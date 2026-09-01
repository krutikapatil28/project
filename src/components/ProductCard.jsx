import { Link } from "react-router-dom";
import { StarIcon, HeartIcon } from "./Icons.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProductImage } from "../productImages.js";

export default function ProductCard({ product, className = "" }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const wished = isWishlisted(product.id);
  const image = product.images?.[0] || getProductImage(product.id, product.category);

  return (
    <Link to={`/product/${product.id}`} className={`tile-card ${className}`}>
      <div className="tile-card__img">
        <img src={image} alt={product.name} loading="lazy" />
        <button
          className={`tile-card__heart ${wished ? "active" : ""}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
        >
          <HeartIcon width={16} height={16} />
        </button>
      </div>

      <div className="tile-card__info">
        <span className="tile-card__name">{product.name}</span>
        <span className="tile-card__price">₹ {product.price}</span>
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
            addToCart({ id: product.id, name: product.name, price: product.price, images: product.images, category: product.category, description: product.description });
          }}
        >
          Add to Cart
        </button>
      </div>
    </Link>
  );
}
