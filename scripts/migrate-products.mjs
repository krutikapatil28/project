// One-time migration: uploads each product's existing local photo(s) to
// Supabase Storage and inserts a matching row into the products table.
// Safe to re-run — it skips any product id that's already in the table.
//
// Run locally (this needs your real admin login, not the public anon key
// alone, since inserting rows requires an authenticated session):
//
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword node scripts/migrate-products.mjs
//
// Reads VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY from your .env file.

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error(
    "Missing ADMIN_EMAIL / ADMIN_PASSWORD.\n" +
      "Run like:  ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword node scripts/migrate-products.mjs"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const ASSETS_DIR = path.join(__dirname, "..", "src", "assets", "products");

const PRODUCTS = [
  { id: "blue-stone-necklace", name: "Blue Stone Necklace", price: 800, category: "Necklace & Chains", subType: "Long necklace", rating: 4.9, reviews: 200, images: ["necklace-blue.jpg"] },
  { id: "layered-chain", name: "Layered Chain", price: 1, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 118, images: ["layered-chain-1.jpg", "layered-chain-2.jpg", "layered-chain-3.jpg"] },
  { id: "statement-choker", name: "Statement Choker", price: 1100, category: "Necklace & Chains", subType: "Temple necklace", rating: 4.8, reviews: 96, images: ["necklace-blue.jpg"] },
  { id: "pearl-drop-earrings", name: "Pearl Drop Earrings", price: 450, category: "Earrings", subType: "Danglers", rating: 4.8, reviews: 152, images: ["earrings-emerald.jpg"] },
  { id: "blue-stone-earrings", name: "Blue Stone Earrings", price: 400, category: "Earrings", subType: "Studs", rating: 4.6, reviews: 84, images: ["earrings-emerald.jpg"] },
  { id: "gold-hoop-earrings", name: "Gold Hoop Earrings", price: 380, category: "Earrings", subType: "Hoops", rating: 4.7, reviews: 130, images: ["earrings-emerald.jpg"] },
  { id: "emerald-ring", name: "Emerald Ring", price: 999, category: "Rings", subType: "Cocktail", rating: 4.9, reviews: 74, images: ["ring-gold.jpg"] },
  { id: "rose-ring", name: "Rose Ring", price: 560, category: "Rings", subType: "Bands", rating: 4.5, reviews: 61, images: ["ring-gold.jpg"] },
  { id: "stackable-band-set", name: "Stackable Band Set", price: 690, category: "Rings", subType: "Bands", rating: 4.6, reviews: 88, images: ["rings-pair.jpg"] },
  { id: "rose-gold-bangle", name: "Rose Gold Bangle", price: 650, category: "Wristwear", subType: "Bangles", rating: 4.8, reviews: 140, images: ["bracelet-diamond.jpg"] },
  { id: "charm-bracelet", name: "Charm Bracelet", price: 520, category: "Wristwear", subType: "Bracelets", rating: 4.6, reviews: 77, images: ["bracelet-diamond.jpg"] },
  { id: "kada-bangle-set", name: "Kada Bangle Set", price: 890, category: "Wristwear", subType: "Kada", rating: 4.7, reviews: 65, images: ["bracelet-diamond.jpg"] },
  { id: "teardrop-pendant", name: "Teardrop Pendant", price: 480, category: "Pendants", subType: "Temple", rating: 4.7, reviews: 58, images: ["pendant-flatlay.jpg"] },
  { id: "initial-pendant", name: "Initial Pendant", price: 350, category: "Pendants", subType: "Initial", rating: 4.6, reviews: 42, images: ["pendant-flatlay.jpg"] },
  { id: "bridal-combo-set", name: "Bridal Combo Set", price: 2200, category: "Combo Sets", subType: "Bridal", rating: 4.9, reviews: 39, images: ["model-necklace-set.jpg"] },
  { id: "everyday-combo-set", name: "Everyday Combo Set", price: 1350, category: "Combo Sets", subType: "Everyday", rating: 4.7, reviews: 51, images: ["model-blue-stones.jpg"] },

  { id: "blue-necklace-set-1495bl", name: "Blue Stone Necklace Set – 1495BL", price: 1495, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["blue-necklace-set-1495bl.jpg"] },
  { id: "black-necklace-set-1420bk", name: "Black Stone Necklace Set – 1420BK", price: 1290, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["black-necklace-set-1420bk.jpg"] },
  { id: "green-necklace-set-1384gn", name: "Green Stone Necklace Set – 1384GN", price: 1384, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["green-necklace-set-1384gn.jpg"] },
  { id: "violet-necklace-set-1315vl", name: "Violet Stone Necklace Set – 1315VL", price: 1165, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["violet-necklace-set-1315vl.jpg"] },
  { id: "pink-necklace-set-1468pk", name: "Pink Stone Necklace Set – 1468PK", price: 1468, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["pink-necklace-set-1468pk.jpg"] },
  { id: "orange-necklace-set-1387or", name: "Orange Stone Necklace Set – 1387OR", price: 1387, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["orange-necklace-set-1387or.jpg"] },
  { id: "magenta-necklace-set-1495mg", name: "Magenta Stone Necklace Set – 1495MG", price: 1495, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["magenta-necklace-set-1495mg.jpg"] },
  { id: "blue-necklace-set-1435bl", name: "Blue Stone Necklace Set – 1435BL", price: 1435, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["blue-necklace-set-1435bl.jpg"] },
  { id: "red-necklace-set-1246rd", name: "Red Stone Necklace Set – 1246RD", price: 1150, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["red-necklace-set-1246rd.jpg"] },
  { id: "violet-necklace-set-1390vl", name: "Violet Stone Necklace Set – 1390VL", price: 1390, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["violet-necklace-set-1390vl.jpg"] },
  { id: "black-necklace-set-1630bk", name: "Black Stone Necklace Set – 1630BK", price: 1630, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["black-necklace-set-1630bk.jpg"] },
  { id: "silver-necklace-set-1717sl", name: "Silver Look Necklace Set – 1717SL", price: 2280, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["silver-necklace-set-1717sl.jpg"] },
  { id: "silver-necklace-set-1570sl", name: "Silver Look Necklace Set – 1570SL", price: 1570, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["silver-necklace-set-1570sl.jpg"] },
  { id: "silver-necklace-set-1378sl", name: "Silver Look Necklace Set – 1378SL", price: 1378, category: "Necklace & Chains", subType: "Short necklace", rating: 4.7, reviews: 12, images: ["silver-necklace-set-1378sl.jpg"] },
  { id: "pink-bangle-1300pk", name: "Pink Stone Bangle – 1300PK", price: 1399, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12, images: ["pink-bangle-1300pk.jpg"] },
  { id: "multicolour-bangle-1660mc", name: "Multicolour Stone Bangle – 1660MC", price: 1599, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12, images: ["multicolour-bangle-1660mc.jpg"] },
  { id: "silver-bangle-1400sl", name: "Silver Look Bangle – 1400SL", price: 1699, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12, images: ["silver-bangle-1400sl.jpg"] },
  { id: "green-bangle-1650gn", name: "Green Stone Bangle – 1650GN", price: 1299, category: "Wristwear", subType: "Bangles", rating: 4.7, reviews: 12, images: ["green-bangle-1650gn.jpg"] },
];

function guessContentType(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "application/octet-stream";
}

async function uploadLocalImage(filename) {
  const filePath = path.join(ASSETS_DIR, filename);
  const fileBuffer = readFileSync(filePath);
  const storagePath = `seed/${Date.now()}-${filename}`;

  const { error } = await supabase.storage
    .from("product-images")
    .upload(storagePath, fileBuffer, { contentType: guessContentType(filename) });

  if (error) throw new Error(`Upload failed for ${filename}: ${error.message}`);

  const { data } = supabase.storage.from("product-images").getPublicUrl(storagePath);
  return data.publicUrl;
}

async function main() {
  console.log("Signing in as", ADMIN_EMAIL, "...");
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  if (authError) {
    console.error("Login failed:", authError.message);
    process.exit(1);
  }
  console.log("Signed in.\n");

  const { data: existing } = await supabase.from("products").select("id");
  const existingIds = new Set((existing || []).map((r) => r.id));

  let migrated = 0;
  let skipped = 0;

  for (const product of PRODUCTS) {
    if (existingIds.has(product.id)) {
      console.log(`SKIP  ${product.id} (already in database)`);
      skipped++;
      continue;
    }

    process.stdout.write(`UPLOAD ${product.id} (${product.images.length} photo${product.images.length > 1 ? "s" : ""})... `);
    const imageUrls = [];
    for (const filename of product.images) {
      const url = await uploadLocalImage(filename);
      imageUrls.push(url);
    }
    console.log("done");

    const { error: insertError } = await supabase.from("products").insert({
      id: product.id,
      name: product.name,
      description: "",
      price: product.price,
      category: product.category,
      sub_type: product.subType,
      images: imageUrls,
      rating: product.rating,
      reviews: product.reviews,
      in_stock: true,
      is_bestseller: false,
      is_new_arrival: false,
    });

    if (insertError) {
      console.error(`  INSERT FAILED for ${product.id}: ${insertError.message}`);
      continue;
    }
    migrated++;
  }

  console.log(`\nDone. Migrated ${migrated}, skipped ${skipped} (already existed).`);
  await supabase.auth.signOut();
}

main();
