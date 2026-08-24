// Thin client for the /api/shadowfax/* serverless functions. The
// Shadowfax API key never touches the browser — it lives only in the
// serverless functions (via process.env.SHADOWFAX_API_KEY).
import { parseJsonResponse } from "./http.js";

export async function checkPincodeServiceability(pincode) {
  const res = await fetch("/api/shadowfax/check-serviceability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not check delivery availability.");
  }
  return data; // { serviceable, cod_available, eta }
}

export async function createShadowfaxShipment({ orderId }) {
  const res = await fetch("/api/shadowfax/create-shipment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });

  const data = await parseJsonResponse(res);

  if (!res.ok) {
    throw new Error(data?.error || "Could not book the shipment.");
  }

  return data;
}

export async function trackShadowfaxShipment(awb) {
  const res = await fetch(`/api/shadowfax/track-shipment?awb=${encodeURIComponent(awb)}`);
  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not fetch tracking status.");
  }
  return data; // { status, history }
}
