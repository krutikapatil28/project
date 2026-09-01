export const PRODUCTS = [
  { id: "blue-stone-necklace", name: "Blue Stone Necklace", price: 800, category: "Necklace & Chains", subType: "Long necklace", rating: 4.9, reviews: 200 },
  { id: "layered-chain", name: "Layered Chain", price: 1, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 118 },
  { id: "statement-choker", name: "Statement Choker", price: 1100, category: "Necklace & Chains", subType: "Temple necklace", rating: 4.8, reviews: 96 },
  { id: "pearl-drop-earrings", name: "Pearl Drop Earrings", price: 450, category: "Earrings", subType: "Danglers", rating: 4.8, reviews: 152 },
  { id: "blue-stone-earrings", name: "Blue Stone Earrings", price: 400, category: "Earrings", subType: "Studs", rating: 4.6, reviews: 84 },
  { id: "gold-hoop-earrings", name: "Gold Hoop Earrings", price: 380, category: "Earrings", subType: "Hoops", rating: 4.7, reviews: 130 },
  { id: "emerald-ring", name: "Emerald Ring", price: 999, category: "Rings", subType: "Cocktail", rating: 4.9, reviews: 74 },
  { id: "rose-ring", name: "Rose Ring", price: 560, category: "Rings", subType: "Bands", rating: 4.5, reviews: 61 },
  { id: "stackable-band-set", name: "Stackable Band Set", price: 690, category: "Rings", subType: "Bands", rating: 4.6, reviews: 88 },
  { id: "rose-gold-bangle", name: "Rose Gold Bangle", price: 650, category: "Wristwear", subType: "Bangles", rating: 4.8, reviews: 140 },
  { id: "charm-bracelet", name: "Charm Bracelet", price: 520, category: "Wristwear", subType: "Bracelets", rating: 4.6, reviews: 77 },
  { id: "kada-bangle-set", name: "Kada Bangle Set", price: 890, category: "Wristwear", subType: "Kada", rating: 4.7, reviews: 65 },
  { id: "teardrop-pendant", name: "Teardrop Pendant", price: 480, category: "Pendant Sets", subType: "Temple", rating: 4.7, reviews: 58 },
  { id: "initial-pendant", name: "Initial Pendant", price: 350, category: "Pendant Sets", subType: "Initial", rating: 4.6, reviews: 42 },
  { id: "bridal-combo-set", name: "Bridal Combo Set", price: 2200, category: "Combo Sets", subType: "Bridal", rating: 4.9, reviews: 39 },
  { id: "everyday-combo-set", name: "Everyday Combo Set", price: 1350, category: "Combo Sets", subType: "Everyday", rating: 4.7, reviews: 51 },

  // --- Real catalog import (Veeha Collections SKU Mastersheet) ---
  { id: "blue-necklace-set-1495bl", name: "Blue Stone Necklace Set – 1495BL", price: 1495, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "black-necklace-set-1420bk", name: "Black Stone Necklace Set – 1420BK", price: 1290, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "green-necklace-set-1384gn", name: "Green Stone Necklace Set – 1384GN", price: 1384, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "violet-necklace-set-1315vl", name: "Violet Stone Necklace Set – 1315VL", price: 1165, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "pink-necklace-set-1468pk", name: "Pink Stone Necklace Set – 1468PK", price: 1468, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "orange-necklace-set-1387or", name: "Orange Stone Necklace Set – 1387OR", price: 1387, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "magenta-necklace-set-1495mg", name: "Magenta Stone Necklace Set – 1495MG", price: 1495, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "blue-necklace-set-1435bl", name: "Blue Stone Necklace Set – 1435BL", price: 1435, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "red-necklace-set-1246rd", name: "Red Stone Necklace Set – 1246RD", price: 1150, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "violet-necklace-set-1390vl", name: "Violet Stone Necklace Set – 1390VL", price: 1390, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "black-necklace-set-1630bk", name: "Black Stone Necklace Set – 1630BK", price: 1630, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "silver-necklace-set-1717sl", name: "Silver Look Necklace Set – 1717SL", price: 2280, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "silver-necklace-set-1570sl", name: "Silver Look Necklace Set – 1570SL", price: 1570, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "silver-necklace-set-1378sl", name: "Silver Look Necklace Set – 1378SL", price: 1378, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12 },
  { id: "pink-bangle-1300pk", name: "Pink Stone Bangle – 1300PK", price: 1399, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12 },
  { id: "multicolour-bangle-1660mc", name: "Multicolour Stone Bangle – 1660MC", price: 1599, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12 },
  { id: "silver-bangle-1400sl", name: "Silver Look Bangle – 1400SL", price: 1699, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12 },
  { id: "green-bangle-1650gn", name: "Green Stone Bangle – 1650GN", price: 1299, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12 },
];

// DEPRECATED — no longer read anywhere. This used to be hardcoded into the
// Category page's sub-tabs, which is why they didn't match what the admin
// dashboard showed (Admin → Homepage Content → Subcategories, backed by
// DEFAULT_SUBCATEGORIES + site_content below). CategoryPage.jsx now reads
// the same admin-editable config that page uses. Left here for reference
// only — safe to delete.
export const SUB_CATEGORIES = {
  "necklace-chains": ["Short necklace", "Long necklace", "Temple necklace", "Maharashtrian"],
  earrings: ["Studs", "Hoops", "Danglers", "Jhumkas"],
  rings: ["Bands", "Cocktail", "Adjustable"],
  wristwear: ["Bangles", "Bracelets", "Kada"],
  pendants: ["Temple", "Floral", "Initial"],
  "combo-sets": ["Bridal", "Everyday", "Festive"],
};

export const CATEGORIES = [
  {
    slug: "necklace-chains",
    name: "Necklace & Chains",
    description:
      "From delicate everyday chains to bold statement necklaces — pieces that frame every neckline.",
  },
  {
    slug: "earrings",
    name: "Earrings",
    description:
      "Studs, hoops, and drops designed to catch the light with every turn of your head.",
  },
  {
    slug: "rings",
    name: "Rings",
    description:
      "Stackable bands and statement stones for hands that do the talking.",
  },
  {
    slug: "wristwear",
    name: "Wristwear",
    description:
      "Bangles, bracelets, and kadas that layer beautifully or shine solo.",
  },
  {
    slug: "pendants",
    name: "Pendant Sets",
    description:
      "Understated charms and pendants that layer beautifully on any chain.",
  },
  {
    slug: "combo-sets",
    name: "Combo Sets",
    description:
      "Curated matching sets for effortless head-to-toe elegance.",
  },
];

export function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
}

// Default subcategory options per category — seeds the admin-editable
// config in site_content (key "subcategories") the first time it's used.
// Once the admin edits this via Admin → Homepage Content → Subcategories,
// their saved version takes over from these defaults.
export const DEFAULT_SUBCATEGORIES = {
  "Necklace & Chains": ["Short Necklace", "Long Necklace", "Mangalsutra"],
  Earrings: ["Studs", "Hoops", "Danglers", "Jhumkas"],
  Rings: ["Silver", "Golden", "Rose Gold"],
  Wristwear: ["Bangles", "Bracelets", "Kada"],
  "Pendant Sets": ["Silver", "Golden", "Rose Gold"],
  "Combo Sets": ["Festive", "Everyday", "Bridal"],
};

// Legacy category-name aliases — a product row saved in the database
// before this rename may still carry the old label. Category filtering
// goes through normalizeCategory() so those older rows keep showing up
// under the renamed category instead of silently disappearing (the same
// class of bug as the old hardcoded SUB_CATEGORIES mismatch above).
const CATEGORY_ALIASES = {
  Pendants: "Pendant Sets",
};

export function normalizeCategory(name) {
  return CATEGORY_ALIASES[name] || name;
}
