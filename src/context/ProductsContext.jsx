import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { compressImage } from "../lib/imageCompression.js";
import { useToast } from "./ToastContext.jsx";

const ProductsContext = createContext(null);

// Converts a DB row (snake_case) into the shape the rest of the app uses
// (camelCase, plus a couple of convenience fields).
function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || "",
    price: Number(row.price),
    category: row.category,
    subType: row.sub_type || "",
    images: row.images || [],
    rating: Number(row.rating) || 4.7,
    reviews: row.reviews || 0,
    inStock: row.in_stock !== false,
    isBestseller: !!row.is_bestseller,
    isNewArrival: !!row.is_new_arrival,
  };
}

// Converts the app's camelCase product shape back into DB columns for
// insert/update calls.
function toRow(product) {
  const row = {};
  if (product.id !== undefined) row.id = product.id;
  if (product.name !== undefined) row.name = product.name;
  if (product.description !== undefined) row.description = product.description;
  if (product.price !== undefined) row.price = Number(product.price);
  if (product.category !== undefined) row.category = product.category;
  if (product.subType !== undefined) row.sub_type = product.subType;
  if (product.images !== undefined) row.images = product.images;
  if (product.rating !== undefined) row.rating = product.rating;
  if (product.reviews !== undefined) row.reviews = product.reviews;
  if (product.inStock !== undefined) row.in_stock = product.inStock;
  if (product.isBestseller !== undefined) row.is_bestseller = product.isBestseller;
  if (product.isNewArrival !== undefined) row.is_new_arrival = product.isNewArrival;
  return row;
}

// One shared source of product data for the whole app — storefront pages
// read from here, and (for signed-in admins) writes go straight to
// Supabase and update every visitor's view, not just the browser that
// made the change.
export function ProductsProvider({ children }) {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError(null);
      setProducts(data.map(fromRow));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();

    // Live-update every open tab/device when the catalog changes anywhere.
    const channel = supabase
      .channel("products-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        refresh();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const addProduct = async (product) => {
    const id =
      product.id ||
      product.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const { error: insertError } = await supabase.from("products").insert(toRow({ ...product, id }));
    if (insertError) {
      toast.error(insertError.message || "Could not add this product.");
      throw insertError;
    }
    await refresh();
    toast.success(`"${product.name}" added.`);
    return id;
  };

  const updateProduct = async (id, changes) => {
    const { error: updateError } = await supabase.from("products").update(toRow(changes)).eq("id", id);
    if (updateError) {
      toast.error(updateError.message || "Could not save changes to this product.");
      throw updateError;
    }
    await refresh();
    toast.success("Product updated.");
  };

  const deleteProduct = async (id) => {
    const product = products.find((p) => p.id === id);
    const { error: deleteError } = await supabase.from("products").delete().eq("id", id);
    if (deleteError) {
      toast.error(deleteError.message || "Could not delete this product.");
      throw deleteError;
    }
    await refresh();
    toast.success(`"${product?.name || "Product"}" deleted.`);
  };

  const toggleStock = async (id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const { error: updateError } = await supabase
      .from("products")
      .update(toRow({ inStock: !product.inStock }))
      .eq("id", id);
    if (updateError) {
      toast.error(updateError.message || "Could not update stock status.");
      throw updateError;
    }
    await refresh();
    toast.success(`Marked "${product.name}" as ${product.inStock ? "Out of Stock" : "In Stock"}.`);
  };

  // Uploads a file to the product-images storage bucket and returns its
  // public URL. Call this once per image, then pass the resulting URLs
  // into addProduct/updateProduct's `images` array.
  const uploadImage = async (file) => {
    const compressed = await compressImage(file, { maxDimension: 1600, quality: 0.82 });
    const ext = compressed.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, compressed);
    if (uploadError) {
      toast.error(uploadError.message || "Image upload failed.");
      throw uploadError;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    return data.publicUrl;
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        loading,
        error,
        refresh,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleStock,
        uploadImage,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used within ProductsProvider");
  return ctx;
}

// Convenience helpers mirroring the old static data/products.js API, so
// existing pages need minimal changes.
export function useFindProduct(id) {
  const { products, loading } = useProducts();
  const product = products.find((p) => p.id === id);
  return { product, loading };
}
