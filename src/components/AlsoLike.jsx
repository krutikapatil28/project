import ProductTile from "./ProductTile.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

export default function AlsoLike({ category, currentId }) {
  const { products } = useProducts();

  const related = products
    .filter((p) => p.id !== currentId && (!category || p.category === category))
    .slice(0, 4);

  const items = related.length > 0 ? related : products.filter((p) => p.id !== currentId).slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="also-like">
      <h2 className="section-heading reveal" style={{ textAlign: "left" }}>
        You may Also Like
      </h2>
      <div className="also-like__grid">
        {items.map((product) => (
          <ProductTile key={product.id} {...product} />
        ))}
      </div>
    </section>
  );
}
