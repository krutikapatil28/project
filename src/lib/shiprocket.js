// Thin client for the /api/shiprocket/* serverless functions. Shiprocket's
// login credentials never touch the browser — they live only in the
// serverless functions (via process.env.SHIPROCKET_EMAIL/PASSWORD).
import { parseJsonResponse } from "./http.js";

export async function checkShiprocketServiceability(pincode, cod = false) {
  const res = await fetch("/api/shiprocket/check-serviceability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode, cod }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not check delivery availability.");
  }
  return data; // { serviceable, cod_available, couriers }
}

export async function createShiprocketShipment({ orderId }) {
  const res = await fetch("/api/shiprocket/create-shipment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });

  const data = await parseJsonResponse(res);

  if (!res.ok) {
    throw new Error(data?.error || "Could not book the shipment via Shiprocket.");
  }

  return data;
}

export async function trackShiprocketShipment(awb) {
  const res = await fetch(`/api/shiprocket/track-shipment?awb=${encodeURIComponent(awb)}`);
  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not fetch tracking status.");
  }
  return data; // { status, history }
}
