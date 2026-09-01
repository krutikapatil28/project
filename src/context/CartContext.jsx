import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useToast } from "./ToastContext.jsx";

const CartContext = createContext(null);
const STORAGE_KEY = "veeha_cart";
const COUPON_STORAGE_KEY = "veeha_coupon";

export function CartProvider({ children }) {
  const toast = useToast();
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(() => {
    try {
      const raw = localStorage.getItem(COUPON_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [items]);

  useEffect(() => {
    try {
      if (coupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(coupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      /* storage unavailable — ignore */
    }
  }, [coupon]);

  const addToCart = (product, qty = 1) => {
    try {
      setItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id ? { ...item, qty: item.qty + qty } : item
          );
        }
        return [...prev, { ...product, qty }];
      });
      toast.success(`${product.name || "Item"} added to cart.`);
    } catch (err) {
      toast.error("Could not add this item to your cart.");
    }
  };

  const removeFromCart = (id) => {
    setItems((prev) => {
      const removed = prev.find((item) => item.id === id);
      if (removed) toast.success(`${removed.name || "Item"} removed from cart.`);
      return prev.filter((item) => item.id !== id);
    });
  };

  const updateQty = (id, qty) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: Math.max(1, qty) } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  // Coupons are entirely admin-managed now (Supabase `coupons` table, see
  // CouponsContext) — nothing is hardcoded here. Every apply does a live
  // lookup so a code the admin just deactivated stops working immediately.
  const applyCoupon = async (code) => {
    const normalized = (code || "").trim().toUpperCase();
    if (!normalized) return false;

    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", normalized)
      .eq("active", true)
      .maybeSingle();

    if (error || !data) {
      toast.error("That coupon code isn't valid.");
      return false;
    }

    setCoupon({ code: normalized, discountPercent: Number(data.discount_percent) });
    toast.success(`Coupon applied — ${data.discount_percent}% off!`);
    return true;
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const cartCount = items.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const couponDiscount = coupon ? Math.round(cartTotal * (coupon.discountPercent / 100)) : 0;
  const cartTotalAfterDiscount = cartTotal - couponDiscount;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartCount,
        cartTotal,
        coupon,
        applyCoupon,
        removeCoupon,
        couponDiscount,
        cartTotalAfterDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
