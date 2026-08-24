import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckCircleIcon, AlertCircleIcon, CloseIcon } from "../components/Icons.jsx";

const ToastContext = createContext(null);

// Lightweight global toast/alert system used across the storefront AND the
// admin dashboard — e.g. "Added to cart", "Logged in", "Product deleted".
// Anything can trigger one via useToast() without prop-drilling: most
// context providers (Auth, Cart, Wishlist, Products, SiteContent, etc.)
// call this directly so every consumer gets consistent feedback for free.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 3200) => {
      const id = ++counter.current;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const success = useCallback((message, duration) => showToast(message, "success", duration), [showToast]);
  const error = useCallback((message, duration) => showToast(message, "error", duration ?? 4200), [showToast]);
  const info = useCallback((message, duration) => showToast(message, "info", duration), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info, dismiss }}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className={`toast toast--${t.type}`} key={t.id}>
            <span className="toast__icon" aria-hidden="true">
              {t.type === "error" ? (
                <AlertCircleIcon width={18} height={18} />
              ) : (
                <CheckCircleIcon width={18} height={18} />
              )}
            </span>
            <span className="toast__message">{t.message}</span>
            <button
              type="button"
              className="toast__close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(t.id)}
            >
              <CloseIcon width={13} height={13} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
