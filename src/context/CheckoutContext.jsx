import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";

const CheckoutContext = createContext(null);
const STORAGE_KEY = "veeha_addresses";

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function fromRow(row) {
  return {
    id: String(row.id),
    label: row.label || "Home",
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || "",
    line1: row.line1,
    line2: row.line2 || "",
    landmark: row.landmark || "",
    city: row.city,
    state: row.state,
    pincode: row.pincode,
  };
}

function toRow(address) {
  return {
    label: address.label || "Home",
    full_name: address.fullName,
    phone: address.phone,
    email: address.email || null,
    line1: address.line1,
    line2: address.line2 || null,
    landmark: address.landmark || null,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
  };
}

// Guests keep using localStorage. Logged-in customers get their saved
// addresses synced to Supabase (table: addresses) so they're available
// on any device, not just the browser they were entered on — and so an
// order can always be traced back to a full, detailed address.
export function CheckoutProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [addresses, setAddresses] = useState(readLocal);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) {
          setAddresses(data.map(fromRow));
        }
      });
  }, [user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
      } catch {
        /* storage unavailable — ignore */
      }
    }
  }, [addresses, user]);

  const addAddress = async (address) => {
    if (user) {
      const { data, error } = await supabase
        .from("addresses")
        .insert({ user_id: user.id, ...toRow(address) })
        .select()
        .single();

      if (error) {
        toast.error(error.message || "Could not save this address.");
        throw error;
      }
      if (data) {
        const withId = fromRow(data);
        setAddresses((prev) => [withId, ...prev]);
        toast.success("Address saved to your profile.");
        return withId;
      }
    }

    const withId = { ...address, id: address.id || `addr-${Date.now()}` };
    setAddresses((prev) => [withId, ...prev.filter((a) => a.id !== withId.id)]);
    return withId;
  };

  const updateAddress = async (id, changes) => {
    setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, ...changes } : a)));

    if (user) {
      const { error } = await supabase
        .from("addresses")
        .update(toRow({ ...changes, id }))
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        toast.error(error.message || "Could not update this address.");
        throw error;
      }
      toast.success("Address updated.");
    }
  };

  const removeAddress = async (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    if (user) {
      const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
      if (error) {
        toast.error(error.message || "Could not remove this address.");
        return;
      }
      toast.success("Address removed.");
    }
  };

  return (
    <CheckoutContext.Provider value={{ addresses, addAddress, updateAddress, removeAddress }}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout must be used within CheckoutProvider");
  return ctx;
}

// --- Run once in Supabase SQL Editor before this works ---
// create table if not exists addresses (
//   id bigint generated always as identity primary key,
//   user_id uuid references auth.users(id) on delete cascade,
//   label text default 'Home',
//   full_name text, phone text, email text,
//   line1 text, line2 text, landmark text,
//   city text, state text, pincode text,
//   created_at timestamptz default now()
// );
// alter table addresses enable row level security;
// create policy "Users manage own addresses" on addresses
//   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
//
// -- If addresses already existed before this update, just add the new columns:
// alter table addresses add column if not exists label text default 'Home';
// alter table addresses add column if not exists email text;
// alter table addresses add column if not exists line2 text;
// alter table addresses add column if not exists landmark text;
//
// -- Let admins see every customer's saved addresses (Customer Detail page):
// create policy "Admins can view all addresses" on addresses
//   for select to authenticated using (is_admin());
