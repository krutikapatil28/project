// POST /api/shadowfax/check-serviceability
// Body: { pincode: "411001" }
// Returns: { serviceable: boolean, cod_available?: boolean, eta?: string }
//
// NOTE: field names / endpoint path below follow Shadowfax's general
// "pincode serviceability" pattern, but I couldn't read their live docs
// (JS-rendered Apiary page) to confirm exact names. Verify against the
// API doc/Postman collection Shadowfax gave you and adjust SHADOWFAX_BASE_URL
// + the response field mapping below if needed — the request/response
// shape here is the one thing most likely to need a tweak.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.SHADOWFAX_API_KEY;
  const baseUrl = process.env.SHADOWFAX_BASE_URL || "https://api.shadowfax.in";

  if (!apiKey) {
    return res.status(500).json({ error: "Shadowfax credentials are not configured on the server." });
  }

  const { pincode } = req.body || {};
  if (!pincode || !/^\d{6}$/.test(String(pincode))) {
    return res.status(400).json({ error: "A valid 6-digit pincode is required." });
  }

  try {
    const response = await fetch(`${baseUrl}/api/pincode/serviceability?pincode=${pincode}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status === 401 ? 401 : 500).json({
        error: "Shadowfax serviceability check failed.",
        details: data,
      });
    }

    return res.status(200).json({
      serviceable: Boolean(data.serviceable ?? data.is_serviceable),
      cod_available: Boolean(data.cod_available),
      eta: data.eta || data.tat || null,
    });
  } catch (err) {
    return res.status(500).json({ error: "Could not reach Shadowfax.", details: err.message });
  }
}
