import PolicyPage from "../components/PolicyPage.jsx";

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      updated="July 2026"
      sections={[
        {
          heading: "Information We Collect",
          paragraphs: ["When you shop with us, we may collect:"],
          list: [
            "Contact details — name, email, phone number, shipping address",
            "Order history and preferences",
            "Payment information (processed securely by our payment partners — we never store your card details)",
            "Basic browsing data to improve site experience",
          ],
        },
        {
          heading: "How We Use Your Information",
          paragraphs: [
            "Your information is used to process orders, provide customer support, send order updates, and — only if you opt in — share offers and new collection updates.",
          ],
        },
        {
          heading: "Data Sharing",
          paragraphs: [
            "We never sell your personal data. We share only what's necessary with trusted partners who help us operate — such as courier companies (for delivery) and payment gateways (for processing transactions).",
          ],
        },
        {
          heading: "Data Security",
          paragraphs: [
            "We use industry-standard measures to protect your data. While no method of transmission over the internet is 100% secure, we work continuously to safeguard your information.",
          ],
        },
        {
          heading: "Your Choices",
          paragraphs: [
            "You can request access to, correction of, or deletion of your personal data at any time by contacting us at veehacollecions2026@gmail.com.",
          ],
        },
      ]}
    />
  );
}
