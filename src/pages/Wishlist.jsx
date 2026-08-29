import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext.jsx";
import { HeartIcon } from "../components/Icons.jsx";
import ProductTile from "../components/ProductTile.jsx";

export default function Wishlist() {
  const { items } = useWishlist();

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Wishlist</span>
        </nav>
      </div>

      <section className="section">
        <div className="container">
          <h1 className="section-heading">Your Wishlist</h1>
          <p className="eyebrow">
            {items.length > 0
              ? `${items.length} piece${items.length > 1 ? "s" : ""} saved for later.`
              : "Save pieces you love and find them here anytime."}
          </p>

          {items.length === 0 ? (
            <div className="wishlist-empty">
              <div className="center" style={{ color: "var(--rose)" }}>
                <HeartIcon width={48} height={48} />
              </div>
              <p>Your wishlist is empty right now.</p>
              <div className="center">
                <Link to="/categories" className="btn btn-solid">
                  Explore the Collection
                </Link>
              </div>
            </div>
          ) : (
            <div className="wishlist-grid">
              {items.map((product) => (
                <ProductTile key={product.id} {...product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
