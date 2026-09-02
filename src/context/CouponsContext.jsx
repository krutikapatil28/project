import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useToast } from "./ToastContext.jsx";

const CouponsContext = createContext(null);

function fromRow(row) {
  return {
    code: row.code,
    discountPercent: Number(row.discount_percent),
    active: row.active,
    createdAt: row.created_at,
  };
}

// Coupons now live entirely in Supabase (table: coupons) so the admin can
// create/edit/deactivate as many codes as they want from the dashboard —
// nothing is hardcoded in the app's source anymore.
export function CouponsProvider({ children }) {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    if (!error && data) {
      setCoupons(data.map(fromRow));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCoupon = async ({ code, discountPercent }) => {
    const normalized = code.trim().toUpperCase();
    const { error } = await supabase
      .from("coupons")
      .insert({ code: normalized, discount_percent: discountPercent, active: true });
    if (error) {
      toast.error(
        error.code === "23505" ? `Coupon "${normalized}" already exists.` : error.message || "Could not create coupon."
      );
      throw error;
    }
    await refresh();
    toast.success(`Coupon "${normalized}" created.`);
  };

  const updateCoupon = async (code, changes) => {
    const row = {};
    if (changes.discountPercent !== undefined) row.discount_percent = changes.discountPercent;
    if (changes.active !== undefined) row.active = changes.active;
    const { error } = await supabase.from("coupons").update(row).eq("code", code);
    if (error) {
      toast.error(error.message || "Could not update coupon.");
      throw error;
    }
    await refresh();
    toast.success(`Coupon "${code}" updated.`);
  };

  const deleteCoupon = async (code) => {
    const { error } = await supabase.from("coupons").delete().eq("code", code);
    if (error) {
      toast.error(error.message || "Could not delete coupon.");
      throw error;
    }
    await refresh();
    toast.success(`Coupon "${code}" deleted.`);
  };

  // Called from checkout/cart — validates a code the shopper typed in
  // against the live table (never trusts a client-side list). Returns the
  // matching coupon or null.
  const validateCoupon = async (code) => {
    const normalized = (code || "").trim().toUpperCase();
    if (!normalized) return null;
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", normalized)
      .eq("active", true)
      .maybeSingle();
    if (error || !data) return null;
    return fromRow(data);
  };

  return (
    <CouponsContext.Provider
      value={{ coupons, loading, addCoupon, updateCoupon, deleteCoupon, validateCoupon, refresh }}
    >
      {children}
    </CouponsContext.Provider>
  );
}

export function useCoupons() {
  const ctx = useContext(CouponsContext);
  if (!ctx) throw new Error("useCoupons must be used within CouponsProvider");
  return ctx;
}

// --- Run once in Supabase SQL Editor before this works ---
// create table if not exists coupons (
//   code text primary key,
//   discount_percent numeric not null default 10,
//   active boolean not null default true,
//   created_at timestamptz default now()
// );
// alter table coupons enable row level security;
// -- Anyone (including guests) can read active coupons, to validate codes at checkout:
// create policy "Anyone can view coupons" on coupons for select using (true);
// -- Only admins can create/edit/delete:
// create policy "Admins manage coupons" on coupons for all to authenticated
//   using (is_admin()) with check (is_admin());
