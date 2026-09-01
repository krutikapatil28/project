import { Link } from "react-router-dom";
import { CATEGORIES } from "../data/products.js";
import { getCategoryImage } from "../productImages.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";
import CraftedToShine from "../components/CraftedToShine.jsx";

export default function ShopByCategoryPage() {
  const { getValue } = useSiteContent();
  const categoryImages = getValue("categoryImages", {});

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Shop by Category</span>
        </nav>
      </div>

      <section className="section">
        <div className="container">
          <h1 className="section-heading">Shop by Category</h1>
          <p className="eyebrow">
            Four ways to find your perfect piece — browse by the jewellery
            you're after.
          </p>

          <div className="scp-grid">
            {CATEGORIES.map((cat) => (
              <Link to={`/category/${cat.slug}`} className="scp-card" key={cat.slug}>
                <img
                  src={categoryImages[cat.slug] || getCategoryImage(cat.slug)}
                  alt={cat.name}
                  loading="lazy"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div className="scp-card__overlay">
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                  <span className="btn btn-outline-cream">Shop {cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CraftedToShine />
    </>
  );
}
