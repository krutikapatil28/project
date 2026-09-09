// POST /api/webhooks/razorpay
//
// Configure this URL in Razorpay Dashboard → Settings → Webhooks:
//   https://<your-domain>/api/webhooks/razorpay
// Subscribe to at least: payment.captured, payment.failed
// Razorpay gives you a webhook secret at setup time — put it in
// RAZORPAY_WEBHOOK_SECRET (this is DIFFERENT from RAZORPAY_KEY_SECRET).
//
// Why a webhook instead of just calling WhatsApp from the browser after
// checkout: this fires server-to-server directly from Razorpay the moment
// a payment is captured, so it still works even if the customer's browser
// tab closes right after paying, their connection drops, etc. — nothing
// about it depends on the customer's device successfully running any more
// JS after payment succeeds.
import crypto from "crypto";
import { supabaseAdmin } from "../_lib/supabaseAdmin.js";
import { sendWhatsAppCloud } from "../_lib/sendWhatsAppCloud.js";
import { sendOrderConfirmationEmail } from "../_lib/sendOrderConfirmationEmail.js";

// Signature verification needs the *raw* request body bytes — Vercel's
// default JSON body parser would already have re-serialized it by the
// time we saw it, which breaks the HMAC comparison. Turning it off here
// and reading the raw stream ourselves.
export const config = {
  api: { bodyParser: false },
};

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function formatMoney(paise) {
  return `Rs. ${(Number(paise || 0) / 100).toLocaleString("en-IN")}`;
}

// The Razorpay Order carries our own order ID in its `receipt` field
// (set when the order was created — see api/create-order.js and
// src/lib/razorpay.js). Fetching it here means we can identify which of
// our orders this is even before our own Supabase row exists yet.
async function getVeehaOrderId(razorpayOrderId) {
  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString("base64");

  const res = await fetch(`https://api.razorpay.com/v1/orders/${razorpayOrderId}`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.receipt || null;
}

// The webhook can arrive slightly before or after our own client-side
// order-save finishes — a few short retries covers that race without
// making the admin wait long for their notification.
async function waitForOrder(orderId, attempts = 5, delayMs = 1500) {
  for (let i = 0; i < attempts; i++) {
    const { data } = await supabaseAdmin.from("orders").select("*").eq("order_id", orderId).maybeSingle();
    if (data) return data;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not configured.");
    return res.status(500).json({ error: "Webhook not configured." });
  }

  const rawBody = await readRawBody(req);
  const signature = req.headers["x-razorpay-signature"];

  const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

  if (signature !== expectedSignature) {
    console.error("Razorpay webhook signature mismatch — rejecting.");
    return res.status(400).json({ error: "Invalid signature." });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).json({ error: "Invalid JSON body." });
  }

  const event = payload.event;

  try {
    if (event === "payment.captured") {
      const payment = payload.payload?.payment?.entity;
      if (!payment) return res.status(200).json({ received: true });

      const veehaOrderId = await getVeehaOrderId(payment.order_id);
      const order = veehaOrderId ? await waitForOrder(veehaOrderId) : null;

      const message = order
        ? `🛍️ NEW ORDER RECEIVED\n\n` +
          `Order: ${order.order_id}\n` +
          `Customer: ${order.address?.fullName || "—"} (${order.address?.phone || "—"})\n` +
          `${(order.items || [])
            .map((i) => `• ${i.name || "Item"} x${i.qty || i.quantity || 1}`)
            .join("\n")}\n\n` +
          `Amount: Rs. ${order.total}\n` +
          `Payment: Razorpay – Paid\n` +
          `📍 ${order.address?.city || ""}, ${order.address?.state || ""}`
        : `🛍️ NEW ORDER RECEIVED\n\n` +
          `Payment ID: ${payment.id}\n` +
          `Amount: ${formatMoney(payment.amount)}\n` +
          `Payment: Razorpay – Paid\n\n` +
          `(Order details not found yet in the system — check the Admin Orders dashboard.)`;

      await sendWhatsAppCloud(message).catch((err) => {
        console.error("WhatsApp send failed for payment.captured:", err.message);
      });

      // Customer confirmation email — same reasoning as WhatsApp above:
      // this used to fire from the browser right after the Razorpay
      // success callback, which raced against the customer closing the
      // tab / backgrounding the app / losing signal right after paying
      // (very common right after a payment goes through on mobile). That
      // caused emails to arrive late or not at all, since a backgrounded
      // tab can get its in-flight request throttled or dropped by the OS.
      // Sending it here instead means it goes out the moment Razorpay
      // confirms payment, independent of the customer's device.
      if (order) {
        await sendOrderConfirmationEmail(order).catch((err) => {
          console.error("Confirmation email failed for payment.captured:", err.message);
        });
      }
    }

    if (event === "payment.failed") {
      const payment = payload.payload?.payment?.entity;
      if (payment) {
        const message =
          `❌ PAYMENT FAILED\n\n` +
          `Payment ID: ${payment.id}\n` +
          `Amount: ${formatMoney(payment.amount)}\n` +
          `Reason: ${payment.error_description || "Unknown"}`;

        await sendWhatsAppCloud(message).catch((err) => {
          console.error("WhatsApp send failed for payment.failed:", err.message);
        });
      }
    }

    // Razorpay just needs a 200 to consider the webhook delivered — it
    // will retry on non-2xx, which we don't want for events we've already
    // (successfully or not) finished handling above.
    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook handler error:", err);
    // Still 200 — we don't want Razorpay hammering retries for an error
    // on our side that a retry won't fix (e.g. WhatsApp misconfigured).
    return res.status(200).json({ received: true, error: err.message });
  }
}
