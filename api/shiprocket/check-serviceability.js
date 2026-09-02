// POST /api/shiprocket/check-serviceability
// Body: { pincode: "411001", cod?: boolean }
// Returns: { serviceable: boolean, cod_available: boolean, couriers: [...] }
//
// NOTE: field names here follow Shiprocket's documented "Check Courier
// Serviceability" endpoint as of their public API docs, but Shiprocket
// does tweak response shapes between account tiers — verify against your
// own account's response the first time you run this live, and adjust
// the mapping below if a field comes back under a different key.
import { getShiprocketToken } from "../_lib/shiprocketAuth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { pincode, cod } = req.body || {};
  if (!pincode || !/^\d{6}$/.test(String(pincode))) {
    return res.status(400).json({ error: "A valid 6-digit pincode is required." });
  }

  const pickupPincode = process.env.SHIPROCKET_PICKUP_PINCODE;
  if (!pickupPincode) {
    return res.status(500).json({ error: "SHIPROCKET_PICKUP_PINCODE is not configured on the server." });
  }

  try {
    const token = await getShiprocketToken();

    const params = new URLSearchParams({
      pickup_postcode: pickupPincode,
      delivery_postcode: String(pincode),
      cod: cod ? "1" : "0",
      weight: "0.2",
    });

    const response = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${params.toString()}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status === 401 ? 401 : 500).json({
        error: "Shiprocket serviceability check failed.",
        details: data,
      });
    }

    const couriers = data?.data?.available_courier_companies || [];

    return res.status(200).json({
      serviceable: couriers.length > 0,
      cod_available: couriers.some((c) => c.cod === 1),
      couriers: couriers.map((c) => ({
        name: c.courier_name,
        etaDays: c.estimated_delivery_days,
        rate: c.rate,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Could not reach Shiprocket." });
  }
}
