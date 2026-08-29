import { Link } from "react-router-dom";
import { ArrowUpRight } from "./Icons.jsx";
import { CATEGORIES } from "../data/products.js";
import { getCategoryImage } from "../productImages.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function Categories() {
  const { getValue } = useSiteContent();
  const categoryImages = getValue("categoryImages", {});

  return (
    <section className="section" id="categories">
      <div className="container">
        <h2 className="section-heading reveal">Shop by Categories</h2>

        <div className="categories-grid">
          {CATEGORIES.map((cat) => (
            <Link className="category-card" to={`/category/${cat.slug}`} key={cat.slug}>
              <div className="category-card__img">
                <img
                  src={categoryImages[cat.slug] || getCategoryImage(cat.slug)}
                  alt={cat.name}
                  loading="lazy"
                />
              </div>
              <div className="category-card__label">
                {cat.name}
                <ArrowUpRight width={18} height={18} />
              </div>
            </Link>
          ))}
        </div>

        <div className="center categories-footer">
          <Link to="/categories" className="btn btn-outline-maroon">
            Explore Categories
          </Link>
        </div>
      </div>
    </section>
  );
}
