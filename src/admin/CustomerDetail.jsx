import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../context/OrdersContext.jsx";
import { supabase } from "../lib/supabaseClient.js";

export default function CustomerDetail() {
  const { phone } = useParams();
  const navigate = useNavigate();
  const { orders } = useOrders();
  const [savedAddresses, setSavedAddresses] = useState([]);

  const customerOrders = orders
    .filter((o) => o.address?.phone === phone)
    .sort((a, b) => new Date(b.placedAt || 0) - new Date(a.placedAt || 0));

  const latest = customerOrders[0];
  const name = latest?.address?.fullName || "—";
  const email = customerOrders.map((o) => o.address?.email).find(Boolean) || "No email on file";
  const totalSpent = customerOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const userId = customerOrders.map((o) => o.userId).find(Boolean);

  // If this customer has an account, pull every address saved to their
  // profile too — not just the ones that happen to appear on past orders.
  useEffect(() => {
    if (!userId) return;
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (data) {
          setSavedAddresses(
            data.map((row) => ({
              id: String(row.id),
              label: row.label || "Home",
              fullName: row.full_name,
              phone: row.phone,
              email: row.email,
              line1: row.line1,
              line2: row.line2,
              landmark: row.landmark,
              city: row.city,
              state: row.state,
              pincode: row.pincode,
            }))
          );
        }
      });
  }, [userId]);

  // Fall back to de-duplicated addresses lifted straight from their past
  // orders, for guest customers with no account (and thus no saved list).
  const orderAddresses = [];
  const seenKeys = new Set();
  customerOrders.forEach((o) => {
    const a = o.address;
    if (!a) return;
    const key = `${a.line1}-${a.pincode}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    orderAddresses.push(a);
  });

  const addressesToShow = savedAddresses.length > 0 ? savedAddresses : orderAddresses;

  if (!latest) {
    return (
      <div className="admin-page">
        <button type="button" className="cart-link" onClick={() => navigate("/admin/customers")}>
          ← Back to Customers
        </button>
        <p className="admin-empty" style={{ marginTop: 16 }}>
          No customer found for this phone number — orders may still be loading.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <button type="button" className="cart-link" onClick={() => navigate("/admin/customers")}>
        ← Back to Customers
      </button>
      <h1 className="admin-page__title" style={{ marginTop: 8 }}>
        {name}
      </h1>

      <div className="admin-detail-grid">
        <div>
          <div className="admin-card" style={{ marginBottom: 20 }}>
            <h2>Contact</h2>
            <p style={{ margin: "4px 0" }}>{phone}</p>
            <p style={{ margin: "4px 0" }}>{email}</p>
            <p style={{ margin: "12px 0 0" }} className="admin-table__sub">
              {customerOrders.length} order{customerOrders.length === 1 ? "" : "s"} · ₹ {totalSpent} total spent
            </p>
          </div>

          <div className="admin-card">
            <h2>Saved Addresses</h2>
            {addressesToShow.length === 0 ? (
              <p className="admin-table__sub">No addresses on file.</p>
            ) : (
              addressesToShow.map((addr, i) => (
                <div key={addr.id || i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid rgba(111,37,50,0.08)" }}>
                  <p style={{ margin: "2px 0" }}>
                    <strong>{addr.fullName}</strong>
                    {addr.label && <span className="address-option__label">{addr.label}</span>}
                  </p>
                  <p style={{ margin: "2px 0" }} className="admin-table__sub">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="admin-card">
          <h2>Order History</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {customerOrders.map((o) => (
                  <tr key={o.orderId}>
                    <td>
                      <Link className="cart-link" to={`/admin/orders/${o.orderId}`}>
                        {o.orderId}
                      </Link>
                    </td>
                    <td>{o.placedAt ? new Date(o.placedAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td>{o.items?.length || 0}</td>
                    <td>₹ {o.total}</td>
                    <td>
                      <span className={`admin-badge admin-badge--${o.status?.toLowerCase()}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
