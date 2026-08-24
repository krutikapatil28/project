import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "./AuthContext.jsx";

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

// Guests keep using localStorage. Logged-in customers get their saved
// addresses synced to Supabase (table: addresses) so they're available
// on any device, not just the browser they were entered on.
export function CheckoutProvider({ children }) {
  const { user } = useAuth();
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
          setAddresses(
            data.map((row) => ({
              id: String(row.id),
              fullName: row.full_name,
              phone: row.phone,
              line1: row.line1,
              city: row.city,
              state: row.state,
              pincode: row.pincode,
            }))
          );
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
        .insert({
          user_id: user.id,
          full_name: address.fullName,
          phone: address.phone,
          line1: address.line1,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        })
        .select()
        .single();

      if (!error && data) {
        const withId = {
          id: String(data.id),
          fullName: data.full_name,
          phone: data.phone,
          line1: data.line1,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
        };
        setAddresses((prev) => [withId, ...prev]);
        return withId;
      }
    }

    const withId = { ...address, id: address.id || `addr-${Date.now()}` };
    setAddresses((prev) => [withId, ...prev.filter((a) => a.id !== withId.id)]);
    return withId;
  };

  const removeAddress = async (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    if (user) {
      await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
    }
  };

  return (
    <CheckoutContext.Provider value={{ addresses, addAddress, removeAddress }}>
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
// create table addresses (
//   id bigint generated always as identity primary key,
//   user_id uuid references auth.users(id) on delete cascade,
//   full_name text, phone text, line1 text, city text, state text, pincode text,
//   created_at timestamptz default now()
// );
// alter table addresses enable row level security;
// create policy "Users manage own addresses" on addresses
//   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
