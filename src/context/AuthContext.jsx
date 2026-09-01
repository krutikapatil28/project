import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

// Real customer authentication via Supabase Auth (the same Supabase project
// already used for products/homepage content) — replaces the earlier
// mock/localStorage-only auth. Requires a `profiles` table; see the SQL
// note at the bottom of this file.
export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login"); // "login" | "signup"

  const loadProfile = async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    setProfile(data || null);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      if (data.session?.user) loadProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) loadProfile(session.user.id);
      else setProfile(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signup = async ({ name, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) {
      toast.error(error.message || "Could not create your account.");
      throw error;
    }

    // Create the profile row right away if we already have a session
    // (email confirmation may be required first, depending on your
    // Supabase Auth settings — if so, there's no session yet and the
    // profile gets created on first login instead, see loadProfile above).
    if (data.user) {
      await supabase.from("profiles").upsert({ id: data.user.id, full_name: name });
    }
    setModalOpen(false);
    if (data.user && !data.session) {
      toast.info("Account created! Check your email to confirm before logging in.");
    } else {
      toast.success("Account created — welcome to Veeha Collections!");
    }
    return data;
  };

  const login = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message || "Could not log in. Please check your details.");
      throw error;
    }
    setModalOpen(false);
    toast.success("Logged in successfully!");
    return data;
  };

  const resetPassword = async (email) => {
  if (!email) {
    throw new Error("Please enter your email address first.");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    toast.error(error.message || "Could not send password reset email.");
    throw error;
  }
  toast.success("Password reset link sent — check your email.");
};

  const logout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully.");
  };

  const updateProfile = async (changes) => {
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({ id: user.id, ...changes });
    if (error) {
      toast.error(error.message || "Could not update your profile.");
      throw error;
    }
    setProfile((p) => ({ ...p, ...changes }));
    toast.success("Profile updated.");
  };

  const openAuthModal = (mode = "login") => {
    setModalMode(mode);
    setModalOpen(true);
  };

  // Shape matches what the rest of the app already expects from `user`
  // (name/email), sourced from Supabase's auth user + our profiles row.
  const displayUser = user
    ? { id: user.id, email: user.email, name: profile?.full_name || user.email.split("@")[0] }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user: displayUser,
        profile,
        loading,
        login,
        signup,
        resetPassword,
        logout,
        updateProfile,
        modalOpen,
        modalMode,
        openAuthModal,
        closeAuthModal: () => setModalOpen(false),
        setModalMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// --- Run once in Supabase SQL Editor before this works ---
// create table profiles (
//   id uuid primary key references auth.users(id) on delete cascade,
//   full_name text,
//   phone text,
//   created_at timestamptz default now()
// );
// alter table profiles enable row level security;
// create policy "Users manage own profile" on profiles
//   for all using (auth.uid() = id) with check (auth.uid() = id);
