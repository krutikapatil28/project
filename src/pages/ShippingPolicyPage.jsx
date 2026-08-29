import PolicyPage from "../components/PolicyPage.jsx";

export default function ShippingPolicyPage() {
  return (
    <PolicyPage
      title="Shipping Policy"
      updated="July 2026"
      sections={[
        {
          heading: "Processing Time",
          paragraphs: [
            "Orders are processed within 1–2 business days of confirmation. During sale periods or festive seasons, processing may take slightly longer — we'll keep you posted if that happens.",
          ],
        },
        {
          heading: "Delivery Timelines",
          paragraphs: ["Estimated delivery times once an order ships:"],
          list: [
            "Metro cities: 3–5 business days",
            "Rest of India: 5–8 business days",
            "Remote/rural pin codes: 8–10 business days",
          ],
        },
        {
          heading: "Shipping Charges",
          paragraphs: [
            "We offer free shipping on all prepaid orders above ₹999. Orders below this amount, and select COD orders, may incur a nominal shipping fee shown at checkout before you place your order.",
          ],
        },
        {
          heading: "Order Tracking",
          paragraphs: [
            "Once your order is dispatched, you'll receive a tracking link via email/SMS so you can follow your package right up to your doorstep.",
          ],
        },
        {
          heading: "Delayed or Lost Shipments",
          paragraphs: [
            "If your order hasn't arrived within the estimated window, reach out to our support team with your order number and we'll investigate with our courier partner right away.",
          ],
        },
      ]}
    />
  );
}
