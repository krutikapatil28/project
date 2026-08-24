import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

export default function BestSellersPage() {
  const { products, loading } = useProducts();
  // Bestsellers = admin-flagged picks first, then highest rated/most reviewed.
  const bestSellers = [...products].sort((a, b) => {
    if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
    return b.reviews - a.reviews;
  });

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Best Sellers</span>
        </nav>
      </div>

      <section className="section">
        <div className="container">
          <div className="bsp-hero">
            <h1>Bestselling Picks</h1>
            <p>
              The pieces our customers keep coming back for — handpicked
              favourites that never go out of style, crafted to complement
              every look.
            </p>
          </div>

          <div className="bsp-grid">
            {loading ? (
              <p className="admin-empty-state">Loading products…</p>
            ) : (
              bestSellers.map((product) => <ProductCard product={product} key={product.id} />)
            )}
          </div>
        </div>
      </section>
    </>
  );
}
