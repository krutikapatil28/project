import { Link, useLocation, Navigate } from "react-router-dom";

export default function OrderSuccessPage() {
  const { state } = useLocation();

  if (!state?.orderId) {
    return <Navigate to="/" replace />;
  }

  const { orderId, total, paymentMethod, paymentId } = state;

  return (
    <section className="section">
      <div className="container order-success">
        <div className="order-success__icon">✓</div>
        <h1>Order Placed Successfully!</h1>
        <p>Thank you for shopping with Veeha Collections. A confirmation has been sent to you.</p>

        <div className="order-success__card">
          <div className="cart-summary__row">
            <span>Order ID</span>
            <span>{orderId}</span>
          </div>
          <div className="cart-summary__row">
            <span>Payment Method</span>
            <span>{paymentMethod}</span>
          </div>
          {paymentId && (
            <div className="cart-summary__row">
              <span>Payment ID</span>
              <span>{paymentId}</span>
            </div>
          )}
          <div className="cart-summary__row cart-summary__row--total">
            <span>Amount Paid</span>
            <span>₹ {total}</span>
          </div>
        </div>

        <div className="order-success__actions">
          <Link to="/categories" className="btn btn-solid">
            Continue Shopping
          </Link>
          <Link to="/account" className="btn btn-outline-maroon">
            View My Orders
          </Link>
        </div>
      </div>
    </section>
  );
}
