// GET /api/shadowfax/track-shipment?awb=XXXX
// Returns: { status, history: [...] }
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.SHADOWFAX_API_KEY;
  const baseUrl = process.env.SHADOWFAX_BASE_URL || "https://api.shadowfax.in";

  if (!apiKey) {
    return res.status(500).json({ error: "Shadowfax credentials are not configured on the server." });
  }

  const { awb } = req.query || {};
  if (!awb) {
    return res.status(400).json({ error: "awb is required." });
  }

  try {
    const response = await fetch(`${baseUrl}/api/orders/track?awb=${encodeURIComponent(awb)}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status === 401 ? 401 : 500).json({
        error: "Shadowfax tracking lookup failed.",
        details: data,
      });
    }

    return res.status(200).json({
      status: data.status,
      history: data.history || data.tracking_events || [],
    });
  } catch (err) {
    return res.status(500).json({ error: "Could not reach Shadowfax.", details: err.message });
  }
}
