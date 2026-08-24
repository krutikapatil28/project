import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Features from "../components/Features.jsx";
import AlsoLike from "../components/AlsoLike.jsx";
import { HeartIcon, MinusIcon, PlusIcon } from "../components/Icons.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { CATEGORIES } from "../data/products.js";
import { useProducts } from "../context/ProductsContext.jsx";
import { getProductGallery } from "../productImages.js";
import { craftedShineImage } from "../assets.js";
import { checkPincodeServiceability } from "../lib/shadowfax.js";

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading } = useProducts();
  const product = products.find((p) => p.id === slug);
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // Prefer real photos uploaded via the admin dashboard; fall back to the
  // bundled seed images for the original demo catalog.
  const gallery =
    product?.images?.length > 0 ? product.images : getProductGallery(slug, product?.category);
  const [activeThumb, setActiveThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const image = gallery[activeThumb] || gallery[0];

  const showPrev = () => setActiveThumb((i) => (i - 1 + gallery.length) % gallery.length);
  const showNext = () => setActiveThumb((i) => (i + 1) % gallery.length);

  // Reset to the first image whenever the visited product changes.
  useEffect(() => {
    setActiveThumb(0);
  }, [slug]);

  const SIZE_OPTIONS = {
    Wristwear: ["2x2", "2x4", "2x6", "2x8"],
  };
  const sizes = product ? SIZE_OPTIONS[product.category] : null;
  const [selectedSize, setSelectedSize] = useState(sizes ? sizes[0] : null);

  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState(null); // { checking, result, error }

  const handlePincodeCheck = async () => {
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeStatus({ error: "Enter a valid 6-digit pincode." });
      return;
    }
    setPincodeStatus({ checking: true });
    try {
      const result = await checkPincodeServiceability(pincode);
      setPincodeStatus({ result });
    } catch (err) {
      setPincodeStatus({ error: err.message });
    }
  };

  const wished = product ? isWishlisted(product.id) : false;

  if (loading) {
    return (
      <div className="container">
        <p className="admin-empty-state" style={{ padding: "80px 0" }}>
          Loading product…
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container">
        <p className="admin-empty-state" style={{ padding: "80px 0" }}>
          We couldn't find that product.{" "}
          <Link to="/collection">Browse the full collection</Link>.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to={`/category/${CATEGORIES.find((c) => c.name === product.category)?.slug || ""}`}>
            {product.category}
          </Link>
          <span>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      <section className="pdp">
        <div className="container">
          <div className="pdp__layout">
            <div className="pdp__thumbs">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  className={`pdp__thumb ${activeThumb === i ? "active" : ""}`}
                  onClick={() => setActiveThumb(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-current={activeThumb === i}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} style={{ borderRadius: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
              ))}
            </div>

            <div className="pdp__main-image">
              <img src={image} alt={product.name} />
              <button
                className="icon-circle pdp__wishlist"
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={wished}
                onClick={() => toggleWishlist(product)}
              >
                <HeartIcon width={19} height={19} fill={wished ? "currentColor" : "none"} />
              </button>
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="icon-circle pdp__slider-arrow pdp__slider-arrow--prev"
                    aria-label="Previous image"
                    onClick={showPrev}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="icon-circle pdp__slider-arrow pdp__slider-arrow--next"
                    aria-label="Next image"
                    onClick={showNext}
                  >
                    ›
                  </button>
                  <div className="pdp__slider-dots">
                    {gallery.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`pdp__slider-dot ${activeThumb === i ? "active" : ""}`}
                        aria-label={`Go to image ${i + 1}`}
                        onClick={() => setActiveThumb(i)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="pdp__info">
              <span className="pdp__variant">{product.category}</span>
              <h1 className="pdp__title">{product.name}</h1>

              <div className="pdp__rating">
                <span className="pdp__stars">★★★★★</span>
                <span>{product.rating}</span>
                <span>· {product.reviews} Reviews</span>
              </div>

              <p className="pdp__price">₹ {product.price}</p>
              <p className="pdp__tax-note">Inclusive of all taxes</p>

              <p className="pdp__desc">
                {product.description?.trim() ||
                  `Designed for everyday elegance, this premium anti-tarnish
                jewellery combines durability with timeless style. Its
                high-quality finish helps maintain its shine, while the
                lightweight construction ensures effortless comfort throughout
                the day. A perfect choice for both casual wear and special
                occasions.`}
              </p>

              <p className="pdp__qty-label">QUANTITY</p>
              <div className="qty-selector">
                <button
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <MinusIcon width={16} height={16} />
                </button>
                <span>{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>
                  <PlusIcon width={16} height={16} />
                </button>
              </div>

              {sizes && (
                <>
                  <p className="pdp__qty-label">SIZE</p>
                  <div className="size-selector">
                    {sizes.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className={selectedSize === s ? "active" : ""}
                        onClick={() => setSelectedSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className="pdp__actions">
                <button
                  type="button"
                  className="btn btn-solid"
                  onClick={() => addToCart({ id: product.id, name: product.name, price: product.price }, qty)}
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="btn btn-outline-maroon"
                  onClick={() => {
                    addToCart({ id: product.id, name: product.name, price: product.price }, qty);
                    navigate("/cart");
                  }}
                >
                  Buy Now
                </button>
              </div>

              <div className="delivery-box">
                <p className="delivery-box__label">DELIVER TO</p>
                <div className="delivery-box__row">
                  <input
                    type="text"
                    placeholder="Enter Pincode"
                    aria-label="Enter pincode"
                    value={pincode}
                    maxLength={6}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  />
                  <button
                    className="btn btn-solid"
                    type="button"
                    onClick={handlePincodeCheck}
                    disabled={pincodeStatus?.checking}
                  >
                    {pincodeStatus?.checking ? "Checking…" : "Check"}
                  </button>
                </div>
                {pincodeStatus?.error && (
                  <p className="delivery-box__note delivery-box__note--error">{pincodeStatus.error}</p>
                )}
                {pincodeStatus?.result && (
                  <p
                    className={`delivery-box__note ${
                      pincodeStatus.result.serviceable
                        ? "delivery-box__note--success"
                        : "delivery-box__note--error"
                    }`}
                  >
                    {pincodeStatus.result.serviceable
                      ? `Delivery available${pincodeStatus.result.eta ? ` — ${pincodeStatus.result.eta}` : ""}${
                          pincodeStatus.result.cod_available ? " · COD available" : ""
                        }`
                      : "Sorry, we don't deliver to this pincode yet."}
                  </p>
                )}
                {!pincodeStatus && (
                  <p className="delivery-box__note">Expected Delivery : 3-5 Business Days</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div style={{ marginTop: "var(--gap-section)" }}>
        <Features />
      </div>

      <div className="container">
        <div className="brand-story">
          <div className="brand-story__img">
            <img src={craftedShineImage} alt="Veeha Collections craftsmanship" loading="lazy" />
          </div>
          <div>
            <h2>Crafted to Shine Everyday</h2>
            <p>
              Veeha Jewellery was created with a simple vision—to make
              elegant, premium-quality fashion jewellery accessible for every
              woman. Every collection is thoughtfully selected to blend
              contemporary designs with timeless beauty, ensuring each piece
              becomes a cherished part of your wardrobe.
            </p>
            <p>
              Whether you're dressing for everyday elegance or celebrating
              life's biggest moments, Veeha Jewellery is designed to make
              every look unforgettable.
            </p>
          </div>
        </div>
      </div>

      <div className="container section">
        <AlsoLike category={product.category} currentId={product.id} />
      </div>
    </>
  );
}
