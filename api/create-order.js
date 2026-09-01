// POST /api/create-order
// Body: { amount: <rupees>, currency?: "INR", receipt?: string }

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID?.trim();
  const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(500).json({
      error: "Razorpay credentials are not configured on the server.",
    });
  }

  try {
    const { amount, currency = "INR", receipt } = req.body || {};

    const amountInPaise = Math.round(Number(amount) * 100);

    if (
      !amountInPaise ||
      Number.isNaN(amountInPaise) ||
      amountInPaise < 100
    ) {
      return res.status(400).json({
        error: "Amount must be at least ₹1 (100 paise).",
      });
    }

    // Razorpay uses HTTP Basic Authentication:
    // username = Key ID
    // password = Key Secret
    const auth = Buffer.from(
      `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const razorpayResponse = await fetch(
      "https://api.razorpay.com/v1/orders",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: receipt || `veeha_${Date.now()}`,
        }),
      }
    );

    const data = await razorpayResponse.json();

    if (!razorpayResponse.ok) {
      console.error("Razorpay API error:", {
        status: razorpayResponse.status,
        code: data?.error?.code,
        description: data?.error?.description,
      });

      return res.status(razorpayResponse.status).json({
        error:
          data?.error?.description ||
          "Razorpay request failed.",
      });
    }

    return res.status(200).json({
      order_id: data.id,
      amount: data.amount,
      currency: data.currency,
    });
  } catch (err) {
    console.error("Create order error:", err);

    return res.status(500).json({
      error: "Failed to create Razorpay order.",
      details: err?.message,
    });
  }
}