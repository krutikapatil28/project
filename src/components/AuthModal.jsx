import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { CloseIcon } from "./Icons.jsx";

export default function AuthModal() {
  const {
  modalOpen,
  modalMode,
  setModalMode,
  closeAuthModal,
  login,
  signup,
  resetPassword,
} = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!modalOpen) return null;

  const isLogin = modalMode === "login";

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || (!isLogin && !form.name)) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(form);
      } else {
        const result = await signup(form);
        // Supabase Auth returns a user with no session yet when email
        // confirmation is required — let the person know instead of
        // silently doing nothing.
        if (result?.user && !result.session) {
          setInfo("Account created! Check your email to confirm before logging in.");
        }
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={closeAuthModal}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" aria-label="Close" onClick={closeAuthModal}>
          <CloseIcon width={20} height={20} />
        </button>

        <div className="modal-brand">
          <img src="/logo.png" alt="Veeha Collections" className="modal-brand-img" />
        </div>
        <h2 id="auth-modal-title" className="modal-title">
          {isLogin ? "Welcome Back" : "Create Your Account"}
        </h2>
        <p className="modal-subtitle">
          {isLogin
            ? "Log in to track orders, manage your wishlist, and check out faster."
            : "Join Veeha Collections for a personalized shopping experience."}
        </p>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {!isLogin && (
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Priya Sharma"
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </label>

          {error && <p className="field-error">{error}</p>}
          {info && <p className="field-info">{info}</p>}

          {isLogin && (
            <button
  type="button"
  className="modal-forgot"
  onClick={async () => {
    setError("");
    setInfo("");

    if (!form.email) {
      setError("Please enter your email address first.");
      return;
    }

    try {
      setSubmitting(true);
      await resetPassword(form.email);
      setInfo("Password reset link sent. Please check your email.");
    } catch (err) {
      setError(err.message || "Could not send password reset email.");
    } finally {
      setSubmitting(false);
    }
  }}
  disabled={submitting}
>
  Forgot password?
</button>
          )}

          <button type="submit" className="btn btn-solid btn-block" disabled={submitting}>
            {submitting ? "Please wait…" : isLogin ? "Log In" : "Sign Up"}
          </button>
        </form>

        <p className="modal-switch">
          {isLogin ? "New to Veeha Collections?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setError("");
              setInfo("");
              setModalMode(isLogin ? "signup" : "login");
            }}
          >
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </p>
      </div>
    </div>
  );
}
