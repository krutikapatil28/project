import { Link } from "react-router-dom";
import { StarIcon, HeartIcon } from "./Icons.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProductImage } from "../productImages.js";

export default function ProductTile({ id, name, price, category, images, compact = false, showPhoto = true }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const wished = isWishlisted(id);
  const numericPrice = typeof price === "number" ? price : Number(String(price).replace(/[^0-9.]/g, ""));
  const image = images?.[0] || getProductImage(id, category);

  return (
    <Link to={`/product/${id}`} className={`tile-card ${compact ? "tile-card--compact" : ""}`}>
      <div className="tile-card__img">
        {showPhoto ? (
          <img src={image} alt={name} loading="lazy" />
        ) : (
          <div className="placeholder-img" role="img" aria-label={name} />
        )}
        <button
          className={`tile-card__heart ${wished ? "active" : ""}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist({ id, name, price });
          }}
        >
          <HeartIcon width={16} height={16} />
        </button>
      </div>

      {compact ? (
        <div className="tile-card__info tile-card__info--compact">
          <div className="tile-card__stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} width={11} height={11} />
            ))}
          </div>
          <span className="tile-card__name">{name}</span>
          <span className="tile-card__price">{typeof price === "number" ? `₹ ${price}` : price}</span>
        </div>
      ) : (
        <div className="tile-card__info">
          <span className="tile-card__name">{name}</span>
          <span className="tile-card__price">{typeof price === "number" ? `₹ ${price}` : price}</span>
          <div className="tile-card__stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} width={13} height={13} />
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline-cream tile-card__cta"
            onClick={(e) => {
              e.preventDefault();
              addToCart({ id, name, price: numericPrice, images, category });
            }}
          >
            Add to Cart
          </button>
        </div>
      )}
    </Link>
  );
}
