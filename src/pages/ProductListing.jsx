import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

const CATEGORIES = [
  "All",
  "Necklace & Chains",
  "Earrings",
  "Rings",
  "Wristwear",
  "Pendants",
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

  useEffect(() => {
    if (categoryParam && CATEGORIES.includes(categoryParam)) {
      setActiveCategory(categoryParam);
    }
  }, [categoryParam]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    if (cat === "All") setSearchParams({});
    else setSearchParams({ category: cat });
  };

  const products = useMemo(() => {
    let list =
      activeCategory === "All"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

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
                ? `${products.length} ${products.length === 1 ? "result" : "results"} found`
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

          <div className="plp-pagination">
            <button aria-label="Previous page">‹</button>
            <button className="active">1</button>
            <button>2</button>
            <button>3</button>
            <button aria-label="Next page">›</button>
          </div>
        </div>
      </section>
    </>
  );
}
