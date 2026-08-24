import { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "./ToastContext.jsx";

const CartContext = createContext(null);
const STORAGE_KEY = "veeha_cart";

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [items]);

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

  const clearCart = () => setItems([]);

  const cartCount = items.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}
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
