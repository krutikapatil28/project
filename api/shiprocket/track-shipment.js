// GET /api/shiprocket/track-shipment?awb=XXXX
// Returns: { status, history: [...] }
import { getShiprocketToken } from "../_lib/shiprocketAuth.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { awb } = req.query || {};
  if (!awb) {
    return res.status(400).json({ error: "awb is required." });
  }

  try {
    const token = await getShiprocketToken();

    const response = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(awb)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status === 401 ? 401 : 500).json({
        error: "Shiprocket tracking lookup failed.",
        details: data,
      });
    }

    const trackData = data?.[awb]?.tracking_data || data?.tracking_data || {};

    return res.status(200).json({
      status: trackData.shipment_status || trackData.current_status || null,
      history: trackData.shipment_track_activities || [],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Could not reach Shiprocket." });
  }
}
