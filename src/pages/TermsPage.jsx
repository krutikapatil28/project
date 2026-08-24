import PolicyPage from "../components/PolicyPage.jsx";

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      updated="July 2026"
      sections={[
        {
          heading: "Using Our Site",
          paragraphs: [
            "By browsing or purchasing from Veeha Collections, you agree to these terms. Please read them carefully before placing an order.",
          ],
        },
        {
          heading: "Product Information",
          paragraphs: [
            "We make every effort to display our jewellery accurately, including color and finish. Slight variations may occur due to screen settings and the handcrafted nature of our pieces.",
          ],
        },
        {
          heading: "Pricing & Payments",
          paragraphs: [
            "All prices are listed in Indian Rupees (₹) and are inclusive of applicable taxes unless stated otherwise. We reserve the right to correct pricing errors and update prices without prior notice.",
          ],
        },
        {
          heading: "Order Acceptance",
          paragraphs: [
            "Placing an order is an offer to purchase. We reserve the right to refuse or cancel any order due to stock issues, pricing errors, or suspected fraudulent activity.",
          ],
        },
        {
          heading: "Intellectual Property",
          paragraphs: [
            "All content on this site — including images, logos, and text — is the property of Veeha Collections and may not be reproduced without permission.",
          ],
        },
        {
          heading: "Limitation of Liability",
          paragraphs: [
            "Veeha Collections is not liable for any indirect or incidental damages arising from the use of our products or website, to the extent permitted by law.",
          ],
        },
      ]}
    />
  );
}
