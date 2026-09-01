import { Link } from "react-router-dom";
import { useOrders } from "../context/OrdersContext.jsx";

const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const { orders, updateOrderStatus } = useOrders();

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Orders</h1>

      <div className="admin-card">
        {orders.length === 0 ? (
          <p className="admin-empty">No orders placed yet.</p>
        ) : (
          <div className="admin-table-wrap">
<table className="admin-table">
            <thead>
              <tr>
                <th className="admin-table__sticky-col">Order ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Placed</th>
                <th>Shipment (AWB)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderId}>
                  <td className="admin-table__sticky-col">
                    <Link className="cart-link" to={`/admin/orders/${o.orderId}`}>
                      {o.orderId}
                    </Link>
                  </td>
                  <td>
                    {o.address?.fullName || "—"}
                    <br />
                    <span className="admin-table__sub">{o.address?.phone}</span>
                  </td>
                  <td>{o.address?.email || "—"}</td>
                  <td>{o.items?.length || 0}</td>
                  <td>₹ {o.total}</td>
                  <td>{o.paymentMethod}</td>
                  <td>{new Date(o.placedAt).toLocaleDateString("en-IN")}</td>
                  <td>
                    {o.awb ? (
                      o.trackingUrl ? (
                        <a href={o.trackingUrl} target="_blank" rel="noreferrer">
                          {o.awb}
                        </a>
                      ) : (
                        o.awb
                      )
                    ) : (
                      <span className="admin-table__sub">Not booked yet</span>
                    )}
                  </td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.orderId, e.target.value)}
                      className="admin-table__select"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
</div>
        )}
      </div>
    </div>
  );
}
