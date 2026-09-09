import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../context/OrdersContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { createShadowfaxShipment } from "../lib/shadowfax.js";
import { createShiprocketShipment } from "../lib/shiprocket.js";
import { sendOrderConfirmationEmail } from "../lib/email.js";
import { getProductImage } from "../productImages.js";
import ImageZoomModal from "../components/ImageZoomModal.jsx";

const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"];

export default function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { orders, updateOrderStatus, updateOrder } = useOrders();
  const [booking, setBooking] = useState(null); // "shadowfax" | "shiprocket" | null
  const [resendingEmail, setResendingEmail] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  const order = orders.find((o) => o.orderId === orderId);

  if (!order) {
    return (
      <div className="admin-page">
        <button type="button" className="cart-link" onClick={() => navigate("/admin/orders")}>
          ← Back to Orders
        </button>
        <p className="admin-empty" style={{ marginTop: 16 }}>
          Order not found — it may have been removed, or hasn't finished loading yet.
        </p>
      </div>
    );
  }

  const address = order.address || {};
  const items = order.items || [];
  const subtotal = order.subtotal ?? items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 1), 0);
  // GST is included in product prices, not added on top — this is only the
  // tax component *within* subtotal, shown for transparency. Fallback for
  // orders placed before gstAmount was stored: extract it from the
  // GST-inclusive subtotal rather than adding 3% on top of it.
  const gstAmount = order.gstAmount ?? Math.round(subtotal - subtotal / 1.03);
  // Prefer the stored charge (always correct); only derive it from the
  // total for orders placed before shipping_charge was tracked — GST is
  // included in the price rather than added on top, so total = subtotal −
  // discount + delivery (no gstAmount term here, unlike an additive-tax
  // model).
  const deliveryPrice = order.shippingCharge ?? Math.max(0, (order.total || 0) - subtotal + (order.couponDiscount || 0));

  const bookVia = async (provider) => {
    setBooking(provider);
    try {
      const shipment =
        provider === "shadowfax"
          ? await createShadowfaxShipment({ orderId: order.orderId })
          : await createShiprocketShipment({ orderId: order.orderId });
      await updateOrder(order.orderId, { awb: shipment.awb, trackingUrl: shipment.tracking_url });
      toast.success(`Shipment booked via ${provider === "shadowfax" ? "Shadowfax" : "Shiprocket"}.`);
    } catch (err) {
      toast.error(err.message || "Could not book this shipment.");
    } finally {
      setBooking(null);
    }
  };

  // The real confirmation email now sends automatically from the Razorpay
  // webhook the instant payment is captured — this button is only a manual
  // fallback for the rare case that failed (e.g. Resend was misconfigured
  // when this order came in).
  const resendEmail = async () => {
    setResendingEmail(true);
    try {
      await sendOrderConfirmationEmail({ orderId: order.orderId });
      toast.success("Confirmation email sent.");
    } catch (err) {
      toast.error(err.message || "Could not send the confirmation email.");
    } finally {
      setResendingEmail(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <button type="button" className="cart-link" onClick={() => navigate("/admin/orders")}>
            ← Back to Orders
          </button>
          <h1 className="admin-page__title" style={{ marginTop: 8 }}>
            Order {order.orderId}
          </h1>
        </div>
        <select
          value={order.status}
          onChange={(e) => updateOrderStatus(order.orderId, e.target.value).catch(() => {})}
          className="admin-table__select"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-detail-grid">
        <div className="admin-card">
          <h2>Items</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={item.id || i}>
                    <td>
                      <img
                        src={item.images?.[0] || getProductImage(item.id, item.category)}
                        alt={item.name}
                        className="admin-table__thumb admin-table__thumb--zoomable"
                        onClick={() => setZoomImage(item.images?.[0] || getProductImage(item.id, item.category))}
                      />
                    </td>
                    <td>{item.name}</td>
                    <td>{item.qty || item.quantity || 1}</td>
                    <td>₹ {item.price}</td>
                    <td>₹ {Number(item.price || 0) * Number(item.qty || item.quantity || 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-invoice-summary">
            <div className="admin-invoice-summary__row">
              <span>Subtotal</span>
              <span>₹ {subtotal}</span>
            </div>
            {order.couponCode && (
              <div className="admin-invoice-summary__row">
                <span>Coupon "{order.couponCode}"</span>
                <span>− ₹ {order.couponDiscount || 0}</span>
              </div>
            )}
            <div className="admin-invoice-summary__row">
              <span>GST (3%) — included in price</span>
              <span>₹ {gstAmount}</span>
            </div>
            <div className="admin-invoice-summary__row">
              <span>Delivery ({order.delivery || "—"})</span>
              <span>{deliveryPrice === 0 ? "Free" : `₹ ${deliveryPrice}`}</span>
            </div>
            <div className="admin-invoice-summary__row admin-invoice-summary__row--total">
              <span>Total Paid</span>
              <span>₹ {order.total}</span>
            </div>
          </div>
        </div>

        <div>
          <div className="admin-card" style={{ marginBottom: 20 }}>
            <h2>Customer & Shipping Address</h2>
            <p style={{ margin: "4px 0" }}>
              <strong>{address.fullName || "—"}</strong>
              {address.label && <span className="address-option__label">{address.label}</span>}
            </p>
            <p style={{ margin: "4px 0" }}>{address.phone}</p>
            <p style={{ margin: "4px 0" }}>{address.email || "No email on file"}</p>
            <p style={{ margin: "12px 0 0", lineHeight: 1.5 }}>
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ""}
              {address.landmark ? ` (near ${address.landmark})` : ""}
              <br />
              {address.city}, {address.state} – {address.pincode}
            </p>
            {address.phone && (
              <p style={{ marginTop: 12 }}>
                <Link className="cart-link" to={`/admin/customers/${encodeURIComponent(address.phone)}`}>
                  View full customer history →
                </Link>
              </p>
            )}
          </div>

          <div className="admin-card" style={{ marginBottom: 20 }}>
            <h2>Payment</h2>
            <p style={{ margin: "4px 0" }}>{order.paymentMethod}</p>
            {order.paymentId && (
              <p style={{ margin: "4px 0" }} className="admin-table__sub">
                ID: {order.paymentId}
              </p>
            )}
            <p style={{ margin: "4px 0" }} className="admin-table__sub">
              Placed {order.placedAt ? new Date(order.placedAt).toLocaleString("en-IN") : "—"}
            </p>
            <button
              type="button"
              className="btn btn-outline-maroon admin-upload-btn--small"
              style={{ marginTop: 10 }}
              disabled={resendingEmail}
              onClick={resendEmail}
            >
              {resendingEmail ? "Sending…" : "Resend confirmation email"}
            </button>
          </div>

          <div className="admin-card">
            <h2>Shipment</h2>
            {order.awb ? (
              <>
                <p style={{ margin: "4px 0" }}>
                  <strong>AWB:</strong> {order.awb}
                </p>
                {order.trackingUrl && (
                  <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="cart-link">
                    Track shipment →
                  </a>
                )}
              </>
            ) : (
              <>
                <p className="admin-table__sub" style={{ marginBottom: 12 }}>
                  Not booked yet — choose a courier to book pickup.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-outline-maroon admin-upload-btn--small"
                    disabled={!!booking}
                    onClick={() => bookVia("shadowfax")}
                  >
                    {booking === "shadowfax" ? "Booking…" : "Book via Shadowfax"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-maroon admin-upload-btn--small"
                    disabled={!!booking}
                    onClick={() => bookVia("shiprocket")}
                  >
                    {booking === "shiprocket" ? "Booking…" : "Book via Shiprocket"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {zoomImage && (
        <ImageZoomModal src={zoomImage} alt="Product photo" onClose={() => setZoomImage(null)} />
      )}
    </div>
  );
}
