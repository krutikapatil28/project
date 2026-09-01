// Sends a WhatsApp message via Meta's official WhatsApp Cloud API.
//
// NOTE on message types: WhatsApp only allows free-form text messages to
// numbers that have messaged your business number within the last 24
// hours. For business-initiated messages outside that window (which is
// exactly what a "new order" alert is), Meta requires a pre-approved
// Message Template. This helper defaults to plain text — fine once you've
// messaged your own WhatsApp Business number recently (keeps the 24h
// window open) — but for guaranteed delivery at any time, create a
// template (e.g. "new_order_alert") in Meta Business Manager, get it
// approved, then set WHATSAPP_TEMPLATE_NAME so this switches to sending
// via that template automatically.
export async function sendWhatsAppCloud(message) {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const adminNumber = process.env.ADMIN_WHATSAPP_NUMBER; // e.g. 91XXXXXXXXXX, digits only
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;

  if (!token || !phoneNumberId || !adminNumber) {
    throw new Error("WhatsApp Cloud API is not configured on the server.");
  }

  const to = adminNumber.replace(/[^\d]/g, "");

  const body = templateName
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: "en" },
          components: [
            {
              type: "body",
              parameters: [{ type: "text", text: message }],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      };

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("WhatsApp Cloud API send failed:", data);
    throw new Error(data?.error?.message || "WhatsApp send failed.");
  }

  return data;
}
