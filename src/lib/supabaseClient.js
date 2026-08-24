import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // Fails loudly in dev/build rather than silently falling back — a
  // misconfigured env var here means every product/admin call would
  // otherwise fail with a confusing network error instead.
  console.error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. " +
      "Set them in .env.local (dev) and in Vercel → Settings → Environment Variables (production)."
  );
}

export const supabase = createClient(url || "", anonKey || "");
