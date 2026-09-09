// Shared by api/webhooks/razorpay.js (the real trigger — fires
// server-to-server the moment Razorpay captures payment, same reasoning as
// sendWhatsAppCloud.js) and api/send-order-confirmation.js (kept as a
// manual/admin "Resend email" fallback for the rare case the webhook
// itself failed or was never configured).
const GST_RATE = 0.03;

function formatMoney(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function buildInvoiceHtml(order) {
  const address = order.address || {};
  const items = Array.isArray(order.items) ? order.items : [];

  const subtotal =
    order.subtotal ?? items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);
  const gstAmount = order.gst_amount ?? Math.round(subtotal - subtotal / (1 + GST_RATE));
  const couponDiscount = Number(order.coupon_discount || 0);
  const deliveryPrice = order.shipping_charge ?? Math.max(0, Number(order.total || 0) - subtotal + couponDiscount);

  const itemRows = items
    .map(
      (item) => `
    <tr>
      <td style="padding:8px 0;">
        <img src="${item.images?.[0] || item.image || ""}" alt="${item.name || "Product"}"
             width="56" height="56" style="border-radius:8px;object-fit:cover;vertical-align:middle;margin-right:10px;" />
        <span style="vertical-align:middle;">
          <strong>${item.name || "Product"}</strong><br/>
          <span style="color:#8a5a63;font-size:12px;">${item.description || ""}</span><br/>
          <span style="color:#8a5a63;font-size:12px;">Qty: ${item.qty || item.quantity || 1}</span>
        </span>
      </td>
      <td style="padding:8px 0;text-align:right;vertical-align:top;">
        ${formatMoney(item.price)} x ${item.qty || item.quantity || 1}<br/>
        <strong>${formatMoney(Number(item.price || 0) * Number(item.qty || item.quantity || 1))}</strong>
      </td>
    </tr>`
    )
    .join("");

  return `
  <div style="font-family:Georgia,'Times New Roman',serif;max-width:560px;margin:0 auto;color:#3a1015;">
    <div style="background:#6f2532;color:#fff;padding:24px;text-align:center;border-radius:12px 12px 0 0;">
      <h1 style="margin:0;font-size:20px;">Veeha Collections</h1>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.85;">Order Confirmed</p>
    </div>
    <div style="padding:24px;border:1px solid #f0dcd8;border-top:none;border-radius:0 0 12px 12px;">
      <p>Hi ${address.fullName || "there"},</p>
      <p>Thank you for your order! Here are your order details:</p>
      <p style="font-size:13px;color:#8a5a63;">Order #${order.order_id} · ${new Date(
        order.placed_at || Date.now()
      ).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>

      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        ${itemRows}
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
        <tr style="border-top:1px solid #f0dcd8;">
          <td style="padding:10px 0 0;font-weight:700;">Total Paid</td>
          <td style="padding:10px 0 0;text-align:right;font-weight:700;">${formatMoney(order.total)}</td>
        </tr>
      </table>

      <p style="margin-top:20px;font-size:14px;">
        <strong>Shipping to:</strong><br/>
        ${address.fullName || ""}<br/>
        ${[address.line1, address.line2, address.landmark].filter(Boolean).join(", ")}<br/>
        ${address.city || ""}, ${address.state || ""} – ${address.pincode || ""}
      </p>

      <p style="margin-top:20px;font-size:13px;color:#8a5a63;">
        Questions about your order? Email us at veehacollecions2026@gmail.com or call +91 8830505738.
      </p>
    </div>
  </div>`;
}

// Throws on failure — callers decide how to handle that (webhook: log and
// move on without failing the whole webhook; manual endpoint: 502 to the
// admin who clicked "Resend").
export async function sendOrderConfirmationEmail(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    throw new Error("Email sending is not configured on the server (missing RESEND_API_KEY / RESEND_FROM_EMAIL).");
  }

  const toEmail = order.address?.email;
  if (!toEmail) {
    throw new Error("This order has no email address on file to send the invoice to.");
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
    throw new Error(data?.message || "Resend rejected the email.");
  }

  return data;
}
