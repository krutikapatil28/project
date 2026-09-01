import { Link } from "react-router-dom";
import { useOrders } from "../context/OrdersContext.jsx";
import { useProducts } from "../context/ProductsContext.jsx";

export default function Dashboard() {
  const { orders } = useOrders();
  const { products } = useProducts();

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const lowStock = products.filter((p) => p.inStock === false).length;

  const STATS = [
    { label: "Total Orders", value: orders.length },
    { label: "Revenue", value: `₹ ${totalRevenue.toLocaleString("en-IN")}` },
    { label: "Pending Orders", value: pendingOrders },
    { label: "Products Listed", value: products.length },
  ];

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Dashboard</h1>

      <div className="admin-stats">
        {STATS.map((s) => (
          <div className="admin-stat-card" key={s.label}>
            <span className="admin-stat-card__value">{s.value}</span>
            <span className="admin-stat-card__label">{s.label}</span>
          </div>
        ))}
      </div>

      {lowStock > 0 && (
        <div className="admin-alert">
          {lowStock} product{lowStock === 1 ? "" : "s"} marked out of stock —{" "}
          <Link to="/admin/products">review inventory</Link>.
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card__header">
          <h2>Recent Orders</h2>
          <Link to="/admin/orders" className="cart-link">
            View all
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="admin-empty">No orders placed yet.</p>
        ) : (
          <div className="admin-table-wrap">
<table className="admin-table">
            <thead>
              <tr>
                <th className="admin-table__sticky-col">Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.orderId}>
                  <td className="admin-table__sticky-col">
                    <Link className="cart-link" to={`/admin/orders/${o.orderId}`}>
                      {o.orderId}
                    </Link>
                  </td>
                  <td>{o.address?.fullName || "—"}</td>
                  <td>₹ {o.total}</td>
                  <td>{o.paymentMethod}</td>
                  <td>
                    <span className={`admin-badge admin-badge--${o.status?.toLowerCase()}`}>
                      {o.status}
                    </span>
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
