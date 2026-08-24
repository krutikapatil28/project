import ProductTile from "./ProductTile.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

export default function NewArrivals() {
  const { products } = useProducts();
  // Admin-flagged new arrivals first; fall back to the most recently added
  // products so the section still shows something before anything's flagged.
  const flagged = products.filter((p) => p.isNewArrival);
  const items = (flagged.length > 0 ? flagged : products).slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section className="section">
      <div className="container">
        <div className="arrivals-header reveal">
          <h2 className="section-heading">Newly Arrived</h2>
        </div>

        <div className="arrivals-grid">
          {items.map((item) => (
            <ProductTile key={item.id} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
