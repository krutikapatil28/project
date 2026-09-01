import { createContext, useContext, useEffect, useState } from "react";
import { PRODUCTS as SEED_PRODUCTS } from "../data/products.js";

const AdminProductsContext = createContext(null);
const STORAGE_KEY = "veeha_admin_products";

// NOTE: this overlays the static catalog in data/products.js with edits
// stored in the browser's localStorage. It's a working prototype so the
// admin screens have something real to manage, but it does NOT persist
// across devices or browsers — that needs a real backend/database (see
// the Supabase plan discussed earlier) before this is production-ready.
export function AdminProductsProvider({ children }) {
  const [products, setProducts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : SEED_PRODUCTS;
    } catch {
      return SEED_PRODUCTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [products]);

  const addProduct = (product) => {
    const id = product.id || product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setProducts((prev) => [{ inStock: true, ...product, id }, ...prev]);
  };

  const updateProduct = (id, changes) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...changes } : p)));
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleStock = (id) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)));
  };

  return (
    <AdminProductsContext.Provider
      value={{ products, addProduct, updateProduct, deleteProduct, toggleStock }}
    >
      {children}
    </AdminProductsContext.Provider>
  );
}

export function useAdminProducts() {
  const ctx = useContext(AdminProductsContext);
  if (!ctx) throw new Error("useAdminProducts must be used within AdminProductsProvider");
  return ctx;
}
