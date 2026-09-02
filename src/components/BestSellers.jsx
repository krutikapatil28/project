import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ProductTile from "./ProductTile.jsx";
import { ArrowLeft, ArrowRight } from "./Icons.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

const PER_PAGE = 2;
const AUTOPLAY_MS = 4000;

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default function BestSellers() {
  const { products } = useProducts();
  // Admin-flagged bestsellers first; if none are flagged yet, fall back to
  // the most-reviewed pieces so the section is never empty.
  const flagged = products.filter((p) => p.isBestseller);
  const list = (flagged.length > 0 ? flagged : [...products].sort((a, b) => b.reviews - a.reviews)).slice(
    0,
    9
  );

  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const pages = chunk(list, PER_PAGE);
  const PAGES = pages.length;
  const timerRef = useRef(null);

  useEffect(() => {
    setPage(0);
  }, [list.length]);

  useEffect(() => {
    if (paused || PAGES <= 1) return undefined;
    timerRef.current = setInterval(() => {
      setPage((p) => (p + 1) % PAGES);
    }, AUTOPLAY_MS);
    return () => clearInterval(timerRef.current);
  }, [paused, PAGES]);

  if (list.length === 0) return null;

  return (
    <section className="section" id="bestsellers">
      <div className="container">
        <div
          className="dark-band bs-band"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="bs-grid">
            <div className="bs-info reveal reveal--left">
              <h2 className="band-heading band-heading--left">Bestselling Picks</h2>
              <p className="band-eyebrow band-eyebrow--left">
                Handpicked favourites that never go out of style—crafted to
                complement every look.
              </p>
              <Link to="/best-sellers" className="btn btn-outline-cream">
                See More
              </Link>
            </div>

            <div className="bs-slider reveal reveal--right">
              <div
                className="bs-slider__track"
                style={{
                  width: `${PAGES * 100}%`,
                  transform: `translateX(-${page * (100 / PAGES)}%)`,
                }}
              >
                {pages.map((group, i) => (
                  <div className="bs-slider__page" style={{ width: `${100 / PAGES}%` }} key={i}>
                    {group.map((product) => (
                      <ProductTile key={product.id} {...product} compact />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {PAGES > 1 && (
            <div className="bs-arrows">
              <button
                type="button"
                className="bs-arrow"
                aria-label="Previous"
                onClick={() => setPage((p) => (p - 1 + PAGES) % PAGES)}
              >
                <ArrowLeft width={18} height={18} />
              </button>
              <button
                type="button"
                className="bs-arrow"
                aria-label="Next"
                onClick={() => setPage((p) => (p + 1) % PAGES)}
              >
                <ArrowRight width={18} height={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
