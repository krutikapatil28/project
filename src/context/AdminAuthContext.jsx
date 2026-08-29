import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useToast } from "./ToastContext.jsx";

const AdminAuthContext = createContext(null);

// Real backend authorization: signing in with Supabase Auth alone is NOT
// enough to become an admin. After a successful sign-in, we check the
// `admin_users` table (see supabase-security-fixes.sql) for a row matching
// this user's id. If there isn't one, we immediately sign them back out
// and refuse to set `admin`.
//
// This matters because the same Supabase Auth user pool is shared with
// normal customer accounts (see AuthContext.jsx) — without this check,
// any customer who signs up on the storefront could log into /admin with
// their own credentials and pass the old "is anyone logged in?" check.
//
// The real enforcement is server-side: every RLS policy that allows admin
// writes (products, categories, site_content, orders) checks membership
// in `admin_users` via the is_admin() SQL function, not just
// `auth.role() = 'authenticated'`. This client-side check exists only to
// give a clean UX (redirect to login with a clear error) — a customer
// can't bypass the real restriction by editing frontend JS, because the
// database itself would still reject their writes.
async function checkIsAdmin(userId) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    // If admin_users doesn't exist yet or RLS blocks the read entirely,
    // fail closed (treat as not-admin) rather than silently granting access.
    console.error("Admin check failed:", error.message);
    return false;
  }
  return !!data;
}

export function AdminAuthProvider({ children }) {
  const toast = useToast();
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const syncSession = async (session) => {
      if (!session?.user) {
        if (!cancelled) setAdmin(null);
        return;
      }
      const isAdmin = await checkIsAdmin(session.user.id);
      if (cancelled) return;
      if (isAdmin) {
        setAdmin({ email: session.user.email, id: session.user.id });
      } else {
        setAdmin(null);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      syncSession(data.session).finally(() => {
        if (!cancelled) setReady(true);
      });
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session);
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message || "Could not log in.");
      return { ok: false, error: error.message };
    }

    const isAdmin = await checkIsAdmin(data.user.id);
    if (!isAdmin) {
      // Important: sign this session back out. Otherwise the person would
      // still have a valid (non-admin) Supabase session lingering, and the
      // AdminLayout guard would need to be the only thing standing between
      // them and /admin — we don't want to rely on that alone.
      await supabase.auth.signOut();
      toast.error("This account is not authorized for admin access.");
      return { ok: false, error: "This account is not authorized for admin access." };
    }

    setAdmin({ email: data.user.email, id: data.user.id });
    toast.success("Logged in to the dashboard.");
    return { ok: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out of the dashboard.");
  };

  return (
    <AdminAuthContext.Provider value={{ admin, ready, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
