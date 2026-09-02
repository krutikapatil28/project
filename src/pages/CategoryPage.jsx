import { useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { CATEGORIES, DEFAULT_SUBCATEGORIES, normalizeCategory } from "../data/products.js";
import { useProducts } from "../context/ProductsContext.jsx";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function CategoryPage() {
  const { slug } = useParams();
  const { products: ALL_PRODUCTS, loading } = useProducts();
  const { getValue } = useSiteContent();
  const category = CATEGORIES.find((c) => c.slug === slug);
  const [sort, setSort] = useState("popular");
  const [activeSub, setActiveSub] = useState("All");

  if (!category) {
    return <Navigate to="/categories" replace />;
  }

  // Same admin-editable config Products.jsx and the admin "Subcategories"
  // tab read/write (site_content key "subcategories", keyed by category
  // *name*) — previously this page read from the old hardcoded
  // SUB_CATEGORIES map instead, which is why the storefront tabs didn't
  // match what was saved in the admin dashboard.
  const subcategoryConfig = getValue("subcategories", DEFAULT_SUBCATEGORIES);
  const subTabs = ["All", ...(subcategoryConfig[category.name] || [])];

  let products = ALL_PRODUCTS.filter((p) => normalizeCategory(p.category) === category.name);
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
