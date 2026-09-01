import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { compressImage } from "../lib/imageCompression.js";
import { useToast } from "./ToastContext.jsx";

const SiteContentContext = createContext(null);

// One row per named block, e.g. key="hero", value={ heading, subtext, image }.
// This lets the admin edit homepage copy/images without a code deploy —
// mirrors the products table pattern in ProductsContext.jsx.
//
// Run this once in the Supabase SQL editor before using the Content admin page:
//
//   create table site_content (
//     key text primary key,
//     value jsonb not null default '{}'::jsonb,
//     updated_at timestamptz default now()
//   );
//   alter table site_content enable row level security;
//   create policy "Public read" on site_content for select using (true);
//   create policy "Public write" on site_content for all using (true) with check (true);
//   -- (Same anon-key-can-write pattern as the products table already uses —
//   -- fine for a prototype, but worth locking down to real admin auth later.)

export function SiteContentProvider({ children }) {
  const toast = useToast();
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("site_content").select("*");
    if (!error && data) {
      const map = {};
      data.forEach((row) => {
        map[row.key] = row.value;
      });
      setContent(map);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Returns the saved value for `key`, or `fallback` if nothing's been
  // configured yet — so every storefront section keeps working with its
  // built-in defaults until an admin actually edits it.
  const getValue = (key, fallback) => content[key] ?? fallback;

  const saveValue = async (key, value) => {
    const { error } = await supabase.from("site_content").upsert({ key, value });
    if (error) {
      toast.error(error.message || "Could not save. Please try again.");
      throw error;
    }
    setContent((prev) => ({ ...prev, [key]: value }));
    toast.success("Saved. Changes are live on the site.");
  };

  // Uploads any homepage content file — photos or short videos — to the
  // "site-images" bucket and returns its public URL. Images get resized/
  // compressed first; video files are uploaded as-is (compressImage passes
  // non-image files through untouched), so keep hero videos short and
  // reasonably sized — there's no server-side transcoding here.
  const uploadContentImage = async (file) => {
    const compressed = await compressImage(file, { maxDimension: 2000, quality: 0.82 });
    const ext = compressed.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const bucket = "site-images";

    let { error } = await supabase.storage.from(bucket).upload(path, compressed);

    if (error && /bucket not found/i.test(error.message || "")) {
      // The "site-images" bucket hasn't been created in this Supabase
      // project yet. Try to create it on the fly (works if the current
      // session has storage-admin rights); if that also fails, surface a
      // clear, actionable message instead of the raw Supabase error.
      const { error: createError } = await supabase.storage.createBucket(bucket, { public: true });
      if (!createError) {
        ({ error } = await supabase.storage.from(bucket).upload(path, compressed));
      } else {
        const friendly =
          'Image upload isn\'t set up yet: the "site-images" storage bucket doesn\'t exist in Supabase. ' +
          "In your Supabase project, go to Storage → New bucket → name it \"site-images\" and mark it Public, then try again.";
        toast.error(friendly, 7000);
        throw new Error(friendly);
      }
    }

    if (error) {
      toast.error(error.message || "Image upload failed.");
      throw error;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  return (
    <SiteContentContext.Provider
      value={{ content, loading, getValue, saveValue, uploadContentImage, refresh }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error("useSiteContent must be used within SiteContentProvider");
  return ctx;
}
