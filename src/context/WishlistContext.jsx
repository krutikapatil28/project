import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "./AuthContext.jsx";
import { useProducts } from "./ProductsContext.jsx";
import { useToast } from "./ToastContext.jsx";

const WishlistContext = createContext(null);
const STORAGE_KEY = "veeha_wishlist";

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Guests keep using localStorage (unchanged behaviour). Once someone is
// logged in, their wishlist syncs to Supabase (table: wishlist_items) so
// it follows them across devices — any local guest items are merged in
// on first login.
//
// wishlist_items only stores { user_id, product_id } — no product_name /
// product_price columns (matches the actual table schema). Full product
// details (name, price, images, category) are looked up live from
// ProductsContext instead of being duplicated into the wishlist table, so
// the wishlist always reflects current pricing/photos and can't drift out
// of sync with the product catalog.
export function WishlistProvider({ children }) {
  const toast = useToast();
  const { user } = useAuth();
  const { products } = useProducts();
  const [localItems, setLocalItems] = useState(readLocal); // guest: full product objects
  const [remoteIds, setRemoteIds] = useState([]); // logged-in: just product ids from Supabase
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!user) {
      setSynced(false);
      setRemoteIds([]);
      return;
    }

    const syncOnLogin = async () => {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", user.id);

      if (error) {
        console.error("Could not load wishlist:", error.message);
        setSynced(true);
        return;
      }

      const remoteProductIds = (data || []).map((row) => row.product_id);
      const local = readLocal();
      const localIds = local.map((item) => item.id);

      // Push any locally-added (guest) items up to Supabase now that we
      // know who they belong to.
      const toInsert = localIds.filter((id) => !remoteProductIds.includes(id));
      if (toInsert.length > 0) {
        await supabase
          .from("wishlist_items")
          .insert(toInsert.map((product_id) => ({ user_id: user.id, product_id })));
      }

      const merged = Array.from(new Set([...remoteProductIds, ...localIds]));
      setRemoteIds(merged);
      setSynced(true);
    };

    syncOnLogin();
  }, [user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(localItems));
      } catch {
        /* storage unavailable — ignore */
      }
    }
  }, [localItems, user]);

  // Hydrate ids -> full product objects from the live catalog, for
  // whichever mode (guest/logged-in) is active.
  const activeIds = user ? remoteIds : localItems.map((item) => item.id);
  const items = activeIds
    .map((id) => products.find((p) => p.id === id) || localItems.find((i) => i.id === id))
    .filter(Boolean);

  const isWishlisted = (id) => activeIds.includes(id);

  const toggleWishlist = async (product) => {
    const exists = isWishlisted(product.id);

    try {
      if (user) {
        setRemoteIds((prev) => (exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]));
        if (synced) {
          const { error } = exists
            ? await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", product.id)
            : await supabase.from("wishlist_items").insert({ user_id: user.id, product_id: product.id });
          if (error) throw error;
        }
      } else {
        setLocalItems((prev) => (exists ? prev.filter((i) => i.id !== product.id) : [...prev, product]));
      }
      toast.success(exists ? `${product.name || "Item"} removed from wishlist.` : `${product.name || "Item"} added to wishlist.`);
    } catch (err) {
      toast.error("Could not update your wishlist. Please try again.");
    }
  };

  const removeFromWishlist = async (id) => {
    const item = items.find((i) => i.id === id);
    try {
      if (user) {
        setRemoteIds((prev) => prev.filter((pid) => pid !== id));
        const { error } = await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", id);
        if (error) throw error;
      } else {
        setLocalItems((prev) => prev.filter((i) => i.id !== id));
      }
      toast.success(`${item?.name || "Item"} removed from wishlist.`);
    } catch (err) {
      toast.error("Could not remove this item from your wishlist.");
    }
  };

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleWishlist, removeFromWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}

// --- Matches the wishlist_items table already created in Supabase ---
// (id, user_id, product_id, created_at — see supabase-security-fixes.sql
// for idempotent CREATE TABLE IF NOT EXISTS + correct RLS policies)
