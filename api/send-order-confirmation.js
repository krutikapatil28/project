// POST /api/send-order-confirmation
// Body: { orderId: string }
//
// This is now a MANUAL fallback only — kept for Admin → Order Detail's
// "Resend confirmation email" button, for the rare case the real trigger
// (the Razorpay webhook, see api/webhooks/razorpay.js + comments there)
// failed or wasn't configured yet when an order came in. The actual
// send logic lives in api/_lib/sendOrderConfirmationEmail.js so both
// places share exactly the same invoice/email code.
import { supabaseAdmin } from "./_lib/supabaseAdmin.js";
import { sendOrderConfirmationEmail } from "./_lib/sendOrderConfirmationEmail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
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

    const data = await sendOrderConfirmationEmail(order);
    return res.status(200).json({ sent: true, id: data.id });
  } catch (err) {
    console.error("Send order confirmation error:", err);
    return res.status(502).json({ error: err.message || "Could not send the confirmation email." });
  }
}
