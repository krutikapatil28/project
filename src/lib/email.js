// Thin client for /api/send-order-confirmation. The email provider's API
// key never touches the browser — it lives only in the serverless function.
import { parseJsonResponse } from "./http.js";

export async function sendOrderConfirmationEmail({ orderId }) {
  const res = await fetch("/api/send-order-confirmation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not send the order confirmation email.");
  }
  return data;
}
