import { useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { CATEGORIES, SUB_CATEGORIES } from "../data/products.js";
import { useProducts } from "../context/ProductsContext.jsx";

export default function CategoryPage() {
  const { slug } = useParams();
  const { products: ALL_PRODUCTS, loading } = useProducts();
  const category = CATEGORIES.find((c) => c.slug === slug);
  const [sort, setSort] = useState("popular");
  const [activeSub, setActiveSub] = useState("All");

  if (!category) {
    return <Navigate to="/categories" replace />;
  }

  const subTabs = ["All", ...(SUB_CATEGORIES[slug] || [])];

  let products = ALL_PRODUCTS.filter((p) => p.category === category.name);
  if (activeSub !== "All") {
    products = products.filter((p) => p.subType === activeSub);
  }
  if (sort === "low-high") products = [...products].sort((a, b) => a.price - b.price);
  if (sort === "high-low") products = [...products].sort((a, b) => b.price - a.price);
  if (sort === "rating") products = [...products].sort((a, b) => b.rating - a.rating);

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/categories">Shop by Category</Link>
          <span>/</span>
          <span aria-current="page">{category.name}</span>
        </nav>
      </div>

      <section className="section">
        <div className="container">
          <div className="bsp-hero">
            <h1>{category.name} Collection</h1>
            <p>{category.description}</p>
          </div>

          <div className="category-subtabs" role="tablist" aria-label={`${category.name} sub-categories`}>
            {subTabs.map((tab) => (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={activeSub === tab}
                className={`category-subtabs__tab ${activeSub === tab ? "active" : ""}`}
                onClick={() => setActiveSub(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="plp-toolbar">
            <span className="plp-toolbar__count">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
          </div>

          {loading ? (
            <p className="admin-empty-state">Loading products…</p>
          ) : products.length === 0 ? (
            <p className="category-subtabs__empty">No pieces in this style yet — check back soon.</p>
          ) : (
            <div className="bsp-grid">
              {products.map((product) => (
                <ProductCard product={product} key={product.id} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
