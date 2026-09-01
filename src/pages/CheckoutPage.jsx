import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useCheckout } from "../context/CheckoutContext.jsx";
import { useOrders } from "../context/OrdersContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { openRazorpayCheckout } from "../lib/razorpay.js";
import { sendOrderConfirmationEmail } from "../lib/email.js";
import { getProductImage } from "../productImages.js";
import { PlusIcon, MinusIcon } from "../components/Icons.jsx";

const STEPS = [
  { title: "Shipping Address", label: "Shipping", sub: "Delivery Address" },
  { title: "Delivery Options", label: "Delivery", sub: "Delivery Options" },
  { title: "Payment Method", label: "Payment", sub: "Payment Methods" },
  { title: "Review & Place Order", label: "Review", sub: "Review & Place Order" },
];

const DELIVERY_OPTIONS = [
  { id: "standard", label: "Standard Delivery", eta: "7–8 business days", price: 0 },
];

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

const GST_RATE = 0.03;

import { checkShiprocketServiceability } from "../lib/shiprocket.js";

export default function CheckoutPage() {
  const { items, cartTotal, coupon, couponDiscount, removeCoupon, clearCart } = useCart();
  const { addresses, addAddress } = useCheckout();
  const { addOrder } = useOrders();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Shipment booking is intentionally NOT triggered automatically here.
  // Which courier (Shadowfax or Shiprocket) ships an order is entirely the
  // admin's call, made per-order from Admin → Orders → Order Detail —
  // nothing books itself the moment an order comes in.

  // Emails the GST invoice / order confirmation once an order is placed.
  // Runs in the background, same as shipment booking — a failure here
  // must never block or roll back an order that already went through.
  const sendConfirmationEmail = async (orderRecord) => {
    try {
      await sendOrderConfirmationEmail({ orderId: orderRecord.orderId });
    } catch (err) {
      console.error("Order confirmation email failed:", err.message);
    }
  };

  // WhatsApp order notifications are NOT triggered from here. Razorpay
  // calls our /api/webhooks/razorpay endpoint directly the moment a
  // payment is captured — that server-to-server webhook is what sends the
  // WhatsApp message, which is more reliable than a client-side call (it
  // still fires even if the customer closes the tab right after paying).

  const [step, setStep] = useState(0);
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || null);
  const [showAddressForm, setShowAddressForm] = useState(addresses.length === 0);
  const [form, setForm] = useState({ ...emptyAddress, email: user?.email || "" });

  const [deliveryId, setDeliveryId] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [shippingQuote, setShippingQuote] = useState({ loading: false, amount: null, error: null });

  const delivery = DELIVERY_OPTIONS.find((d) => d.id === deliveryId);
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  // Looks up a real shipping rate via Shiprocket's courier serviceability
  // check for the selected address's pincode, so the customer sees an
  // actual estimated shipping cost rather than always "Free". Falls back
  // to the flat delivery option price if Shiprocket isn't reachable/
  // configured, so checkout never breaks because of this.
  useEffect(() => {
    if (!selectedAddress?.pincode) {
      setShippingQuote({ loading: false, amount: null, error: null });
      return;
    }
    let cancelled = false;
    setShippingQuote({ loading: true, amount: null, error: null });
    checkShiprocketServiceability(selectedAddress.pincode, false)
      .then((result) => {
        if (cancelled) return;
        const cheapest = result.couriers?.length
          ? Math.min(...result.couriers.map((c) => Number(c.rate) || Infinity))
          : null;
        setShippingQuote({
          loading: false,
          amount: Number.isFinite(cheapest) ? Math.round(cheapest) : null,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setShippingQuote({ loading: false, amount: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [selectedAddress?.pincode, paymentMethod]);

  // Real Shiprocket rate takes priority when available; otherwise fall
  // back to the flat delivery option price (₹0 for Standard Delivery).
  const deliveryPrice = shippingQuote.amount ?? delivery?.price ?? 0;
  const subtotalAfterDiscount = cartTotal - couponDiscount;
  const gstAmount = Math.round(subtotalAfterDiscount * GST_RATE);
  const orderTotal = subtotalAfterDiscount + gstAmount + deliveryPrice;

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container cart-empty">
          <p>Your cart is empty — add something you love before checking out.</p>
          <Link to="/categories" className="btn btn-solid">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.fullName ||
      !form.phone ||
      !form.email ||
      !form.line1 ||
      !form.city ||
      !form.state ||
      !form.pincode
    ) {
      setError("Please fill in all required address fields.");
      return;
    }
    setError("");
    const saved = await addAddress(form);
    setSelectedAddressId(saved.id);
    setShowAddressForm(false);
    setForm({ ...emptyAddress, email: user?.email || "" });
    setStep(1);
  };

  const goTo = (target) => {
    if (target === 1 && !selectedAddressId) {
      setError("Please select or add a shipping address.");
      setStep(0);
      return;
    }
    setError("");
    setStep(target);
  };

  const placeOrder = async () => {
    setError("");
    const orderId = `VEEHA-${Date.now().toString().slice(-8)}`;
    const orderRecord = {
      orderId,
      userId: user?.id || null,
      items,
      subtotal: cartTotal,
      couponCode: coupon?.code || null,
      couponDiscount: couponDiscount || 0,
      gstAmount,
      shippingCharge: deliveryPrice,
      total: orderTotal,
      address: selectedAddress,
      delivery: delivery.label,
    };

    setProcessing(true);
    openRazorpayCheckout({
      amount: orderTotal,
      receipt: orderId,
      name: selectedAddress?.fullName || "",
      contact: selectedAddress?.phone || "",
      onSuccess: async (response) => {
        try {
          const saved = await addOrder({
            ...orderRecord,
            paymentMethod: "Razorpay (UPI/Card)",
            paymentId: response.razorpay_payment_id,
          });
          setProcessing(false);
          sendConfirmationEmail(saved);
          removeCoupon();
          clearCart();
          navigate("/order-success", {
            state: {
              orderId,
              total: orderTotal,
              paymentMethod: "Razorpay (UPI/Card)",
              paymentId: response.razorpay_payment_id,
            },
          });
        } catch (err) {
          setProcessing(false);
          setError(
            "Payment succeeded but we couldn't save your order — please contact support with this " +
              `payment ID: ${response.razorpay_payment_id}`
          );
        }
      },
      onFailure: (message) => {
        setProcessing(false);
        setError(message);
      },
    });
  };

  const openAccordion = (i) => {
    // Only allow revisiting a step that's already been completed, or the current one.
    if (i <= step) {
      setStep(i);
    }
  };

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/cart">Cart</Link>
          <span>/</span>
          <span aria-current="page">Checkout</span>
        </nav>
      </div>

      <section className="section checkout-page">
        <div className="container">
          <h1 className="cart-page__title">Checkout</h1>

          <div className="checkout-tracker">
            {STEPS.map((s, i) => (
              <div className="checkout-tracker__step" key={s.label}>
                <span
                  className={`checkout-tracker__dot ${step === i ? "active" : ""} ${step > i ? "done" : ""}`}
                >
                  {step > i ? "✓" : i + 1}
                </span>
                <div className="checkout-tracker__text">
                  <strong>{s.label}</strong>
                  <span>{s.sub}</span>
                </div>
                {i < STEPS.length - 1 && <span className="checkout-tracker__line" />}
              </div>
            ))}
          </div>

          {error && <p className="checkout-error">{error}</p>}

          <div className="checkout-layout">
            <div className="checkout-main">
              {/* 1. Shipping Address */}
              <div className={`checkout-accordion ${step === 0 ? "open" : ""}`}>
                <button
                  type="button"
                  className="checkout-accordion__header"
                  onClick={() => openAccordion(0)}
                >
                  <span>1. Shipping Address</span>
                  {step === 0 ? <MinusIcon width={16} height={16} /> : <PlusIcon width={16} height={16} />}
                </button>

                {step === 0 && (
                  <div className="checkout-accordion__body">
                    {addresses.length > 0 && !showAddressForm && (
                      <div className="address-list">
                        {addresses.map((addr) => (
                          <label className="address-option" key={addr.id}>
                            <input
                              type="radio"
                              name="address"
                              checked={selectedAddressId === addr.id}
                              onChange={() => setSelectedAddressId(addr.id)}
                            />
                            <span>
                              <strong>{addr.fullName}</strong> · {addr.phone}
                              {addr.label && <span className="address-option__label">{addr.label}</span>}
                              <br />
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} –{" "}
                              {addr.pincode}
                            </span>
                          </label>
                        ))}
                        <button type="button" className="cart-link" onClick={() => setShowAddressForm(true)}>
                          + Add a new address
                        </button>
                        <div className="checkout-actions">
                          <button type="button" className="btn btn-solid" onClick={() => goTo(1)}>
                            Deliver to this Address
                          </button>
                        </div>
                      </div>
                    )}

                    {showAddressForm && (
                      <form className="address-form" onSubmit={handleAddressSubmit}>
                        <div className="address-form__grid">
                          <label>
                            Address Label
                            <select
                              value={form.label}
                              onChange={(e) => setForm({ ...form, label: e.target.value })}
                            >
                              <option value="Home">Home</option>
                              <option value="Work">Work</option>
                              <option value="Other">Other</option>
                            </select>
                          </label>
                          <label>
                            Full Name
                            <input
                              type="text"
                              value={form.fullName}
                              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                              required
                            />
                          </label>
                          <label>
                            Phone Number
                            <input
                              type="tel"
                              value={form.phone}
                              onChange={(e) => setForm({ ...form, phone: e.target.value })}
                              required
                            />
                          </label>
                          <label>
                            Email
                            <input
                              type="email"
                              value={form.email}
                              onChange={(e) => setForm({ ...form, email: e.target.value })}
                              placeholder="For your order confirmation & invoice"
                              required
                            />
                          </label>
                          <label className="address-form__full">
                            Address Line 1
                            <input
                              type="text"
                              value={form.line1}
                              onChange={(e) => setForm({ ...form, line1: e.target.value })}
                              placeholder="House no., street, area"
                              required
                            />
                          </label>
                          <label className="address-form__full">
                            Address Line 2 (optional)
                            <input
                              type="text"
                              value={form.line2}
                              onChange={(e) => setForm({ ...form, line2: e.target.value })}
                              placeholder="Apartment, floor, etc."
                            />
                          </label>
                          <label>
                            Landmark (optional)
                            <input
                              type="text"
                              value={form.landmark}
                              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                            />
                          </label>
                          <label>
                            City
                            <input
                              type="text"
                              value={form.city}
                              onChange={(e) => setForm({ ...form, city: e.target.value })}
                              required
                            />
                          </label>
                          <label>
                            State
                            <input
                              type="text"
                              value={form.state}
                              onChange={(e) => setForm({ ...form, state: e.target.value })}
                              required
                            />
                          </label>
                          <label>
                            Pincode
                            <input
                              type="text"
                              value={form.pincode}
                              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                              required
                            />
                          </label>
                        </div>

                        <div className="checkout-actions">
                          <button type="submit" className="btn btn-solid">
                            Save & Continue
                          </button>
                          {addresses.length > 0 && (
                            <button
                              type="button"
                              className="btn btn-outline-maroon"
                              onClick={() => setShowAddressForm(false)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Delivery Options */}
              <div className={`checkout-accordion ${step === 1 ? "open" : ""}`}>
                <button
                  type="button"
                  className="checkout-accordion__header"
                  onClick={() => openAccordion(1)}
                  disabled={step < 1}
                >
                  <span>2. Delivery Options</span>
                  {step === 1 ? <MinusIcon width={16} height={16} /> : <PlusIcon width={16} height={16} />}
                </button>

                {step === 1 && (
                  <div className="checkout-accordion__body">
                    <div className="delivery-options">
                      {DELIVERY_OPTIONS.map((opt) => (
                        <label className="delivery-option" key={opt.id}>
                          <input
                            type="radio"
                            name="delivery"
                            checked={deliveryId === opt.id}
                            onChange={() => setDeliveryId(opt.id)}
                          />
                          <span>
                            <strong>{opt.label}</strong>
                            <br />
                            <span className="delivery-option__eta">{opt.eta}</span>
                          </span>
                          <span className="delivery-option__price">
                            {opt.price === 0 ? "Free" : `₹ ${opt.price}`}
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="checkout-actions">
                      <button type="button" className="btn btn-outline-maroon" onClick={() => setStep(0)}>
                        Back
                      </button>
                      <button type="button" className="btn btn-solid" onClick={() => goTo(2)}>
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Payment Method */}
              <div className={`checkout-accordion ${step === 2 ? "open" : ""}`}>
                <button
                  type="button"
                  className="checkout-accordion__header"
                  onClick={() => openAccordion(2)}
                  disabled={step < 2}
                >
                  <span>3. Payment Method</span>
                  {step === 2 ? <MinusIcon width={16} height={16} /> : <PlusIcon width={16} height={16} />}
                </button>

                {step === 2 && (
                  <div className="checkout-accordion__body">
                    <div className="payment-options">
                      <label className="payment-option">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "razorpay"}
                          onChange={() => setPaymentMethod("razorpay")}
                        />
                        <span>
                          <strong>UPI / Card / Netbanking</strong>
                          <br />
                          <span className="delivery-option__eta">
                            Pay securely via Razorpay — supports UPI apps and all major debit/credit cards.
                          </span>
                        </span>
                      </label>
                    </div>

                    <div className="checkout-actions">
                      <button type="button" className="btn btn-outline-maroon" onClick={() => setStep(1)}>
                        Back
                      </button>
                      <button type="button" className="btn btn-solid" onClick={() => goTo(3)}>
                        Review Order
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Review & Place Order */}
              <div className={`checkout-accordion ${step === 3 ? "open" : ""}`}>
                <button
                  type="button"
                  className="checkout-accordion__header"
                  onClick={() => openAccordion(3)}
                  disabled={step < 3}
                >
                  <span>4. Review & Place Order</span>
                  {step === 3 ? <MinusIcon width={16} height={16} /> : <PlusIcon width={16} height={16} />}
                </button>

                {step === 3 && (
                  <div className="checkout-accordion__body">
                    <div className="review-block">
                      <div className="review-row">
                        <strong>Shipping to</strong>
                        <button type="button" className="cart-link" onClick={() => setStep(0)}>
                          Edit
                        </button>
                      </div>
                      <p>
                        {selectedAddress?.fullName}, {selectedAddress?.line1}, {selectedAddress?.city},{" "}
                        {selectedAddress?.state} – {selectedAddress?.pincode}
                      </p>

                      <div className="review-row">
                        <strong>Delivery</strong>
                        <button type="button" className="cart-link" onClick={() => setStep(1)}>
                          Edit
                        </button>
                      </div>
                      <p>
                        {delivery.label} ({delivery.eta}) —{" "}
                        {deliveryPrice === 0 ? "Free" : `₹ ${deliveryPrice}`}
                      </p>

                      <div className="review-row">
                        <strong>Payment</strong>
                        <button type="button" className="cart-link" onClick={() => setStep(2)}>
                          Edit
                        </button>
                      </div>
                      <p>UPI / Card / Netbanking (Razorpay)</p>
                    </div>

                    <div className="checkout-actions">
                      <button type="button" className="btn btn-outline-maroon" onClick={() => setStep(2)}>
                        Back
                      </button>
                      <button type="button" className="btn btn-solid" onClick={placeOrder} disabled={processing}>
                        {processing ? "Processing…" : `Pay ₹ ${orderTotal}`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="cart-summary">
              <div className="cart-summary__card">
                <h2>Order Summary</h2>

                <div className="checkout-summary-items">
                  {items.map((item) => (
                    <div className="checkout-summary-item" key={item.id}>
                      <Link to={`/product/${item.id}`}>
                        <img src={item.images?.[0] || getProductImage(item.id, item.category)} alt={item.name} />
                      </Link>
                      <div>
                        <Link to={`/product/${item.id}`} className="checkout-summary-item__name">
                          {item.name}
                        </Link>
                        <span className="checkout-summary-item__qty">Qty : {item.qty}</span>
                      </div>
                      <span className="checkout-summary-item__price">₹ {item.price * item.qty}</span>
                    </div>
                  ))}
                </div>

                <div className="cart-summary__row">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹ {cartTotal}</span>
                </div>
                {coupon && (
                  <div className="cart-summary__row cart-summary__row--discount">
                    <span>Coupon "{coupon.code}"</span>
                    <span>− ₹ {couponDiscount}</span>
                  </div>
                )}
                <div className="cart-summary__row">
                  <span>GST (3%)</span>
                  <span>₹ {gstAmount}</span>
                </div>
                <div className="cart-summary__row">
                  <span>
                    Delivery ({delivery.label})
                    {shippingQuote.loading && " · checking rate…"}
                  </span>
                  <span>{deliveryPrice === 0 ? "Free" : `₹ ${deliveryPrice}`}</span>
                </div>
                <div className="cart-summary__row cart-summary__row--total">
                  <span>Total</span>
                  <span>₹ {orderTotal}</span>
                </div>
              </div>

              {selectedAddress && (
                <div className="cart-delivery">
                  <p>
                    <strong>Deliver to:</strong>
                    <br />
                    {selectedAddress.fullName}, {selectedAddress.line1},<br />
                    {selectedAddress.city}, {selectedAddress.state} – {selectedAddress.pincode}
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
