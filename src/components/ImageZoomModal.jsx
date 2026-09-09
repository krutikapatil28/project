import { useEffect } from "react";
import { CloseIcon } from "./Icons.jsx";

// A simple full-screen lightbox — click any product photo, see it enlarged,
// click anywhere (or Esc) to close. Used on the product detail page and in
// the admin Order Detail page so a photo is always one click away from a
// full-size view, the way most e-commerce sites handle product zoom.
export default function ImageZoomModal({ src, alt, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!src) return null;

  return (
    <div className="image-zoom-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <button type="button" className="image-zoom-overlay__close" aria-label="Close" onClick={onClose}>
        <CloseIcon width={20} height={20} />
      </button>
      <img src={src} alt={alt || "Enlarged product photo"} onClick={(e) => e.stopPropagation()} />
    </div>
  );
}
