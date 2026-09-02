import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import Features from "../components/Features.jsx";
import AlsoLike from "../components/AlsoLike.jsx";
import { getProductImage } from "../productImages.js";
import { FREE_DELIVERY_THRESHOLD } from "../lib/shippingRates.js";

export default function CartPage() {
  const {
    items,
    removeFromCart,
    updateQty,
    cartTotal,
    clearCart,
    coupon,
    applyCoupon,
    removeCoupon,
    couponDiscount,
    cartTotalAfterDiscount,
  } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState("");

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    if (await applyCoupon(couponInput)) {
      setCouponInput("");
    }
  };

  const moveToWishlist = (item) => {
    if (!isWishlisted(item.id)) toggleWishlist(item);
    removeFromCart(item.id);
  };

  const moveAllToWishlist = () => {
    items.forEach((item) => {
      if (!isWishlisted(item.id)) toggleWishlist(item);
    });
    clearCart();
  };

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Cart</span>
        </nav>
      </div>

      <section className="section cart-page">
        <div className="container">
          <h1 className="cart-page__title">Shopping Cart</h1>

          {items.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty.</p>
              <Link to="/categories" className="btn btn-solid">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items">
                <div className="cart-items__header">
                  <span>
                    {items.length} {items.length === 1 ? "item" : "items"} in the cart
                  </span>
                  <button type="button" className="cart-link" onClick={moveAllToWishlist}>
                    Move all to wishlist
                  </button>
                </div>

                {items.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <Link to={`/product/${item.id}`}>
                      <img
                        src={item.images?.[0] || getProductImage(item.id, item.category)}
                        alt={item.name}
                        className="cart-item__img"
                      />
                    </Link>

                    <div className="cart-item__body">
                      <div className="cart-item__top">
                        <div>
                          <Link to={`/product/${item.id}`} className="cart-item__name">
                            {item.name}
                          </Link>
                          {item.description && <p className="cart-item__variant">{item.description}</p>}
                        </div>
                        <button
                          type="button"
                          className="cart-item__remove"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeFromCart(item.id)}
                        >
                          ×
                        </button>
                      </div>

                      <div className="cart-item__bottom">
                        <div className="cart-item__actions">
                          <button type="button" className="cart-link" onClick={() => moveToWishlist(item)}>
                            Move to wishlist
                          </button>
                          <button type="button" className="cart-link" onClick={() => removeFromCart(item.id)}>
                            Remove
                          </button>
                        </div>

                        <div className="cart-item__qty">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.id, item.qty - 1)}
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.id, item.qty + 1)}
                          >
                            +
                          </button>
                        </div>

                        <span className="cart-item__price">₹ {item.price * item.qty}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <aside className="cart-summary">
                <div className="cart-summary__card">
                  <h2>Order Summary</h2>
                  <div className="cart-summary__row">
                    <span>Subtotal ({items.length} items)</span>
                    <span>₹ {cartTotal}</span>
                  </div>

                  {coupon ? (
                    <>
                      <div className="cart-summary__row cart-summary__row--discount">
                        <span>
                          Coupon "{coupon.code}" applied
                          <button type="button" className="cart-link" onClick={removeCoupon} style={{ marginLeft: 8 }}>
                            Remove
                          </button>
                        </span>
                        <span>− ₹ {couponDiscount}</span>
                      </div>
                    </>
                  ) : (
                    <form className="cart-coupon-form" onSubmit={handleApplyCoupon}>
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                      />
                      <button type="submit" className="btn btn-outline-maroon">
                        Apply
                      </button>
                    </form>
                  )}

                  <div className="cart-summary__row">
                    <span>Shipping</span>
                    <span>
                      {cartTotalAfterDiscount >= FREE_DELIVERY_THRESHOLD
                        ? "Free"
                        : "₹75–₹85 (at checkout)"}
                    </span>
                  </div>
                  <div className="cart-summary__row">
                    <span>Taxes</span>
                    <span>Included</span>
                  </div>
                  <div className="cart-summary__row cart-summary__row--total">
                    <span>Total</span>
                    <span>₹ {cartTotalAfterDiscount}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-solid btn-block"
                    onClick={() => navigate("/checkout")}
                  >
                    Proceed to Checkout
                  </button>
                  <Link to="/categories" className="btn btn-outline-maroon btn-block">
                    Continue Shopping
                  </Link>
                </div>

                <div className="cart-delivery">
                  <p className="cart-delivery__free-shipping">
                    {cartTotalAfterDiscount >= FREE_DELIVERY_THRESHOLD
                      ? "🎉 This order qualifies for free delivery!"
                      : `Add ₹${FREE_DELIVERY_THRESHOLD - cartTotalAfterDiscount} more to get FREE delivery!`}
                  </p>
                  <p>
                    <strong>Delivery charge:</strong> Free above ₹{FREE_DELIVERY_THRESHOLD} · ₹75 within
                    Pune · ₹85 to other cities
                  </p>
                  <p>
                    <strong>Estimated Delivery:</strong> 7–8 Days
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      <div className="container">
        <Features />
      </div>

      <section className="section">
        <div className="container">
          <AlsoLike />
        </div>
      </section>
    </>
  );
}
