import necklaceBlue from "./assets/products/necklace-blue.jpg";
import layeredChain1 from "./assets/products/layered-chain-1.jpg";
import layeredChain2 from "./assets/products/layered-chain-2.jpg";
import layeredChain3 from "./assets/products/layered-chain-3.jpg";
import blueNecklace1495bl from "./assets/products/blue-necklace-set-1495bl.jpg";
import blackNecklace1420bk from "./assets/products/black-necklace-set-1420bk.jpg";
import greenNecklace1384gn from "./assets/products/green-necklace-set-1384gn.jpg";
import violetNecklace1315vl from "./assets/products/violet-necklace-set-1315vl.jpg";
import pinkNecklace1468pk from "./assets/products/pink-necklace-set-1468pk.jpg";
import orangeNecklace1387or from "./assets/products/orange-necklace-set-1387or.jpg";
import magentaNecklace1495mg from "./assets/products/magenta-necklace-set-1495mg.jpg";
import blueNecklace1435bl from "./assets/products/blue-necklace-set-1435bl.jpg";
import redNecklace1246rd from "./assets/products/red-necklace-set-1246rd.jpg";
import violetNecklace1390vl from "./assets/products/violet-necklace-set-1390vl.jpg";
import blackNecklace1630bk from "./assets/products/black-necklace-set-1630bk.jpg";
import silverNecklace1717sl from "./assets/products/silver-necklace-set-1717sl.jpg";
import silverNecklace1570sl from "./assets/products/silver-necklace-set-1570sl.jpg";
import silverNecklace1378sl from "./assets/products/silver-necklace-set-1378sl.jpg";
import pinkBangle1300pk from "./assets/products/pink-bangle-1300pk.jpg";
import multicolourBangle1660mc from "./assets/products/multicolour-bangle-1660mc.jpg";
import silverBangle1400sl from "./assets/products/silver-bangle-1400sl.jpg";
import greenBangle1650gn from "./assets/products/green-bangle-1650gn.jpg";
import earringsEmerald from "./assets/products/earrings-emerald.jpg";
import ringGold from "./assets/products/ring-gold.jpg";
import ringsPair from "./assets/products/rings-pair.jpg";
import braceletDiamond from "./assets/products/bracelet-diamond.jpg";
import pendantFlatlay from "./assets/products/pendant-flatlay.jpg";
import modelBlueStones from "./assets/products/model-blue-stones.jpg";
import modelNecklaceSet from "./assets/products/model-necklace-set.jpg";
import modelFlamenco from "./assets/products/model-flamenco.jpg";
import modelSari from "./assets/products/model-sari.jpg";

// One representative photo per category — used for category cards and as
// the fallback image for every product that belongs to that category.
export const CATEGORY_IMAGES = {
  "necklace-chains": necklaceBlue,
  earrings: earringsEmerald,
  rings: ringGold,
  wristwear: braceletDiamond,
  pendants: pendantFlatlay,
  "combo-sets": modelBlueStones,
};

// Real product photo sets, keyed by product id. Any product listed here
// gets a proper multi-image slider on its detail page. Products not listed
// fall back to a single repeated image (see getProductGallery below).
export const PRODUCT_GALLERIES = {
  "layered-chain": [layeredChain1, layeredChain2, layeredChain3],
};

// Specific overrides for individual products, keyed by product id.
// Anything not listed here falls back to its category's image.
export const PRODUCT_IMAGES = {
  "blue-stone-necklace": necklaceBlue,
  "layered-chain": necklaceBlue,
  "statement-choker": necklaceBlue,
  "blue-necklace-set-1495bl": blueNecklace1495bl,
  "black-necklace-set-1420bk": blackNecklace1420bk,
  "green-necklace-set-1384gn": greenNecklace1384gn,
  "violet-necklace-set-1315vl": violetNecklace1315vl,
  "pink-necklace-set-1468pk": pinkNecklace1468pk,
  "orange-necklace-set-1387or": orangeNecklace1387or,
  "magenta-necklace-set-1495mg": magentaNecklace1495mg,
  "blue-necklace-set-1435bl": blueNecklace1435bl,
  "red-necklace-set-1246rd": redNecklace1246rd,
  "violet-necklace-set-1390vl": violetNecklace1390vl,
  "black-necklace-set-1630bk": blackNecklace1630bk,
  "silver-necklace-set-1717sl": silverNecklace1717sl,
  "silver-necklace-set-1570sl": silverNecklace1570sl,
  "silver-necklace-set-1378sl": silverNecklace1378sl,
  "pink-bangle-1300pk": pinkBangle1300pk,
  "multicolour-bangle-1660mc": multicolourBangle1660mc,
  "silver-bangle-1400sl": silverBangle1400sl,
  "green-bangle-1650gn": greenBangle1650gn,
  "blue-stone-earrings": earringsEmerald,
  "pearl-drop-earrings": earringsEmerald,
  "gold-hoop-earrings": earringsEmerald,
  "kundan-jhumkas": earringsEmerald,
  "emerald-ring": ringGold,
  "rose-ring": ringGold,
  "stackable-band-set": ringsPair,
  "rose-gold-bangle": braceletDiamond,
  "charm-bracelet": braceletDiamond,
  "kada-bangle-set": braceletDiamond,
  "teardrop-pendant": pendantFlatlay,
  "initial-pendant": pendantFlatlay,
  "temple-pendant-set": pendantFlatlay,
  "bridal-combo-set": modelNecklaceSet,
  "everyday-combo-set": modelBlueStones,
};

const CATEGORY_NAME_TO_SLUG = {
  "Necklace & Chains": "necklace-chains",
  Earrings: "earrings",
  Rings: "rings",
  Wristwear: "wristwear",
  "Pendant Sets": "pendants",
  Pendants: "pendants", // legacy label — kept so old product rows still resolve an image
  "Combo Sets": "combo-sets",
};

// Looks up the best image for a product: an explicit override, then its
// category's photo, then a general fallback.
export function getProductImage(id, categoryName) {
  if (PRODUCT_IMAGES[id]) return PRODUCT_IMAGES[id];
  const slug = CATEGORY_NAME_TO_SLUG[categoryName];
  if (slug && CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
  return necklaceBlue;
}

// Returns the full set of images for a product's detail-page slider.
// Falls back to repeating the single best image if no gallery is defined.
export function getProductGallery(id, categoryName) {
  if (PRODUCT_GALLERIES[id]) return PRODUCT_GALLERIES[id];
  const fallback = getProductImage(id, categoryName);
  return [fallback];
}

export function getCategoryImage(slug) {
  return CATEGORY_IMAGES[slug] || necklaceBlue;
}

// Lifestyle / model photography for banners and brand-story sections.
export const LIFESTYLE_IMAGES = {
  modelBlueStones,
  modelNecklaceSet,
  modelFlamenco,
  modelSari,
};
