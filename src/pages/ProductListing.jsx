import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useProducts } from "../context/ProductsContext.jsx";
import { normalizeCategory } from "../data/products.js";

const CATEGORIES = [
  "All",
  "Necklace & Chains",
  "Earrings",
  "Rings",
  "Wristwear",
  "Pendant Sets",
  "Combo Sets",
];

export default function ProductListing() {
  const { products: PRODUCTS, loading } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchTerm = searchParams.get("search") || "";
  const [activeCategory, setActiveCategory] = useState(
    categoryParam && CATEGORIES.includes(categoryParam) ? categoryParam : "All"
  );
  const [sort, setSort] = useState("popular");
  const PAGE_SIZE = 24;
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (categoryParam && CATEGORIES.includes(categoryParam)) {
      setActiveCategory(categoryParam);
    }
  }, [categoryParam]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    setPage(1);
    if (cat === "All") setSearchParams({});
    else setSearchParams({ category: cat });
  };

  const allFilteredProducts = useMemo(() => {
    let list =
      activeCategory === "All"
        ? PRODUCTS
        : PRODUCTS.filter((p) => normalizeCategory(p.category) === activeCategory);

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }

    if (sort === "low-high") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high-low") list = [...list].sort((a, b) => b.price - a.price);

    return list;
  }, [activeCategory, sort, searchTerm, PRODUCTS]);

  // Reset back to page 1 whenever the filtered set changes underneath the
  // current page (new search, category, or sort) — otherwise you could
  // land on an empty "page 4 of 2" after narrowing the results.
  useEffect(() => {
    setPage(1);
  }, [activeCategory, searchTerm, sort]);

  const totalPages = Math.max(1, Math.ceil(allFilteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const products = allFilteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const goToPage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">{searchTerm ? "Search Results" : "All Products"}</span>
        </nav>
      </div>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <div className="plp-header">
            <h1 className="section-heading">
              {searchTerm ? `Search Results for "${searchTerm}"` : "All Products"}
            </h1>
            <p className="eyebrow">
              {searchTerm
                ? `${allFilteredProducts.length} ${allFilteredProducts.length === 1 ? "result" : "results"} found`
                : "Discover jewellery that combines timeless elegance with lasting shine — handpicked pieces for every occasion."}
            </p>
          </div>

          <div className="plp-toolbar">
            <div className="plp-chips">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`chip ${activeCategory === cat ? "active" : ""}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="plp-grid">
            {loading ? (
              <p className="admin-empty-state">Loading products…</p>
            ) : (
              products.map((product) => <ProductCard product={product} key={product.id} />)
            )}
          </div>

          {totalPages > 1 && (
            <div className="plp-pagination">
              <button
                aria-label="Previous page"
                onClick={() => goToPage(Math.max(1, safePage - 1))}
                disabled={safePage === 1}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Keep the pager compact for large catalogs: always show
                // the first/last pages and a small window around the
                // current page, collapsing the rest into "…".
                const showPage =
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  Math.abs(pageNum - safePage) <= 1;
                const showEllipsisBefore = pageNum === safePage - 2 && pageNum > 1;
                if (!showPage && !showEllipsisBefore) return null;
                if (showEllipsisBefore) {
                  return (
                    <span key={`ellipsis-${pageNum}`} className="plp-pagination__ellipsis">
                      …
                    </span>
                  );
                }
                return (
                  <button
                    key={pageNum}
                    className={pageNum === safePage ? "active" : ""}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                aria-label="Next page"
                onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                disabled={safePage === totalPages}
              >
                ›
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
