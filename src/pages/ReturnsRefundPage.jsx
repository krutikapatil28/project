import PolicyPage from "../components/PolicyPage.jsx";

export default function ReturnsRefundPage() {
  return (
    <PolicyPage
      title="Returns & Refund Policy"
      updated="July 2026"
      sections={[
        {
          heading: "Return Window",
          paragraphs: [
            "You can request a return within 7 days of delivery if the piece is unused, unworn, and in its original packaging with all tags intact.",
          ],
        },
        {
          heading: "Non-Returnable Items",
          paragraphs: ["For hygiene and customization reasons, the following cannot be returned:"],
          list: [
            "Earrings (unless received damaged or defective)",
            "Made-to-order or personalized/engraved pieces",
            "Items marked as final sale",
          ],
        },
        {
          heading: "How to Request a Return",
          paragraphs: [
            "Email us at VeehaCollections@gmail.com with your order number and reason for return. Our team will confirm eligibility and share pickup or drop-off instructions within 24–48 hours.",
          ],
        },
        {
          heading: "Refunds",
          paragraphs: [
            "Once we receive and inspect the returned item, refunds are processed to your original payment method within 5–7 business days. Cash on Delivery orders are refunded via bank transfer or UPI.",
          ],
        },
        {
          heading: "Exchanges",
          paragraphs: [
            "Want a different size or piece instead? Let us know when you request your return, and we'll help you exchange it — subject to availability.",
          ],
        },
        {
          heading: "Damaged or Defective Items",
          paragraphs: [
            "If a piece arrives damaged or defective, contact us within 48 hours of delivery with photos of the item and packaging, and we'll arrange a free replacement or full refund.",
          ],
        },
      ]}
    />
  );
}
