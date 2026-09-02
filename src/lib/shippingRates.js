// Fixed delivery pricing for the whole store — replaces the old per-order
// Shiprocket rate lookup so every customer sees one predictable number
// instead of a live-quoted rate that varies by courier/pincode.
//
// Free above ₹3000 (post-discount) subtotal. Below that: ₹75 within Pune,
// ₹85 to any other city. Shipping always originates from Pune.
export const FREE_DELIVERY_THRESHOLD = 3000;
export const PUNE_DELIVERY_CHARGE = 75;
export const OTHER_CITY_DELIVERY_CHARGE = 85;

// `city` is whatever the customer typed into the address form (free text),
// so this compares case-/whitespace-insensitively rather than requiring an
// exact match.
export function getDeliveryCharge(subtotal, city) {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  const normalizedCity = (city || "").trim().toLowerCase();
  return normalizedCity === "pune" ? PUNE_DELIVERY_CHARGE : OTHER_CITY_DELIVERY_CHARGE;
}
