import { Link } from "react-router-dom";
import { useOrders } from "../context/OrdersContext.jsx";

export default function AdminCustomers() {
  const { orders } = useOrders();

  // No real customer-accounts backend yet — customers are derived from
  // the shipping details on each order, grouped by phone number.
  const customers = [];
  const seen = new Map();

  orders.forEach((o) => {
    const phone = o.address?.phone;
    if (!phone) return;
    if (seen.has(phone)) {
      const c = seen.get(phone);
      c.orderCount += 1;
      c.totalSpent += o.total || 0;
      if (!c.email && o.address?.email) c.email = o.address.email;
    } else {
      const c = {
        name: o.address?.fullName,
        phone,
        email: o.address?.email || "",
        city: o.address?.city,
        state: o.address?.state,
        orderCount: 1,
        totalSpent: o.total || 0,
      };
      seen.set(phone, c);
      customers.push(c);
    }
  });

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Customers</h1>
      <p className="admin-page__note">
        Built from shipping details on placed orders — a full customer accounts
        system (sign-up, order history per login) needs a real backend.
      </p>

      <div className="admin-card">
        {customers.length === 0 ? (
          <p className="admin-empty">No customers yet — they'll show up here once orders come in.</p>
        ) : (
          <div className="admin-table-wrap">
<table className="admin-table">
            <thead>
              <tr>
                <th className="admin-table__sticky-col">Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Location</th>
                <th>Orders</th>
                <th>Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.phone}>
                  <td className="admin-table__sticky-col">
                    <Link className="cart-link" to={`/admin/customers/${encodeURIComponent(c.phone)}`}>
                      {c.name}
                    </Link>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.email || "—"}</td>
                  <td>
                    {c.city}, {c.state}
                  </td>
                  <td>{c.orderCount}</td>
                  <td>₹ {c.totalSpent}</td>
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
