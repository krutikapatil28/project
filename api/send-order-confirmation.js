// POST /api/send-order-confirmation
// Body: { orderId: string }
//
// Loads the real order from Supabase (service-role client — never trusts
// browser-supplied totals/items) and emails a GST-inclusive invoice to the
// customer's registered email via Resend (https://resend.com).
//
// Setup required (see README for the full walkthrough):
//   1. Create a free Resend account, verify a sending domain.
//   2. Set env vars: RESEND_API_KEY, RESEND_FROM_EMAIL
//      (e.g. "Veeha Collections <orders@veehacollections.com>")
import { supabaseAdmin } from "./_lib/supabaseAdmin.js";

const GST_RATE = 0.03;

function formatMoney(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function buildInvoiceHtml(order) {
  const address = order.address || {};
  const items = Array.isArray(order.items) ? order.items : [];

  // Prefer the stored breakdown (new orders); fall back to deriving it
  // from the total for orders placed before GST breakdown was tracked.
  const subtotal =
    order.subtotal ?? items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);
  // Product prices already include GST — this is only the tax component
  // *within* subtotal (shown for transparency, as Indian invoices must
  // break out GST even on tax-inclusive pricing), never added on top.
  const gstAmount = order.gst_amount ?? Math.round(subtotal - subtotal / (1 + GST_RATE));
  const couponDiscount = Number(order.coupon_discount || 0);
  // Prefer the stored charge — deriving it from total/subtotal alone (the
  // old fallback) silently comes out wrong on any order with a coupon
  // applied, because it doesn't account for the discount. No gstAmount
  // term here: GST is inside subtotal, not added into total.
  const deliveryPrice = order.shipping_charge ?? Math.max(0, Number(order.total || 0) - subtotal + couponDiscount);

  const itemsRows = items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;width:56px;">
            ${
              item.images?.[0]
                ? `<img src="${item.images[0]}" alt="${item.name || "Item"}" width="56" height="56" style="border-radius:6px;object-fit:cover;display:block;" />`
                : ""
            }
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;">
            <div style="font-weight:600;">${item.name || "Item"}</div>
            ${item.description ? `<div style="font-size:12px;color:#8a5a63;margin-top:2px;">${item.description}</div>` : ""}
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:center;">${item.qty || item.quantity || 1}</td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;">${formatMoney(item.price)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;">${formatMoney(
            Number(item.price || 0) * Number(item.qty || item.quantity || 1)
          )}</td>
        </tr>`
    )
    .join("");

  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#3a1420;">
    <div style="background:#6f2532;padding:24px;text-align:center;">
      <h1 style="color:#fff3ea;margin:0;font-size:22px;">Veeha Collections</h1>
    </div>
    <div style="padding:24px;">
      <h2 style="font-size:18px;">Your order is confirmed 🎉</h2>
      <p>Hi ${address.fullName || "there"}, thanks for shopping with us — here's your invoice.</p>

      <p style="margin:16px 0 4px;"><strong>Order ID:</strong> ${order.order_id}</p>
      <p style="margin:0 0 16px;"><strong>Placed on:</strong> ${new Date(
        order.placed_at || Date.now()
      ).toLocaleDateString("en-IN")}</p>

      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr>
            <th style="text-align:left;border-bottom:2px solid #6f2532;padding-bottom:8px;"></th>
            <th style="text-align:left;border-bottom:2px solid #6f2532;padding-bottom:8px;">Item</th>
            <th style="text-align:center;border-bottom:2px solid #6f2532;padding-bottom:8px;">Qty</th>
            <th style="text-align:right;border-bottom:2px solid #6f2532;padding-bottom:8px;">Price</th>
            <th style="text-align:right;border-bottom:2px solid #6f2532;padding-bottom:8px;">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>

      <table style="width:100%;margin-top:12px;font-size:14px;">
        <tr>
          <td style="padding:4px 0;">Subtotal</td>
          <td style="padding:4px 0;text-align:right;">${formatMoney(subtotal)}</td>
        </tr>
        ${
          couponDiscount > 0
            ? `<tr>
          <td style="padding:4px 0;">Coupon${order.coupon_code ? ` "${order.coupon_code}"` : ""}</td>
          <td style="padding:4px 0;text-align:right;">− ${formatMoney(couponDiscount)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:4px 0;font-size:12px;color:#8a5a63;">GST (3%) — included in price</td>
          <td style="padding:4px 0;text-align:right;">${formatMoney(gstAmount)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;">Delivery (${order.delivery || "Standard Delivery"})</td>
          <td style="padding:4px 0;text-align:right;">${deliveryPrice === 0 ? "Free" : formatMoney(deliveryPrice)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-top:2px solid #6f2532;font-weight:bold;">Total Paid</td>
          <td style="padding:8px 0;border-top:2px solid #6f2532;text-align:right;font-weight:bold;">${formatMoney(
            order.total
          )}</td>
        </tr>
      </table>

      <h3 style="margin-top:24px;font-size:15px;">Shipping to</h3>
      <p style="margin:0;font-size:14px;line-height:1.5;">
        ${address.fullName || ""}<br/>
        ${address.line1 || ""}${address.line2 ? `, ${address.line2}` : ""}<br/>
        ${address.city || ""}, ${address.state || ""} – ${address.pincode || ""}<br/>
        Phone: ${address.phone || ""}
      </p>

      <p style="margin-top:24px;font-size:13px;color:#8a5a63;">
        Payment method: ${order.payment_method || "—"}<br/>
        Questions about your order? Just reply to this email.
      </p>
    </div>
  </div>`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return res.status(500).json({
      error:
        "Email sending is not configured on the server yet (missing RESEND_API_KEY / RESEND_FROM_EMAIL).",
    });
  }

  const { orderId } = req.body || {};
  if (!orderId) {
    return res.status(400).json({ error: "Missing orderId." });
  }

  try {
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ error: "Order not found." });
    }

    const toEmail = order.address?.email;
    if (!toEmail) {
      return res.status(400).json({
        error: "This order has no email address on file to send the invoice to.",
      });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: toEmail,
        subject: `Your Veeha Collections order ${order.order_id} is confirmed`,
        html: buildInvoiceHtml(order),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Resend send failed:", data);
      return res.status(502).json({ error: "Could not send the confirmation email.", details: data });
    }

    return res.status(200).json({ sent: true, id: data.id });
  } catch (err) {
    console.error("Send order confirmation error:", err);
    return res.status(500).json({ error: err.message || "Could not send the confirmation email." });
  }
}
