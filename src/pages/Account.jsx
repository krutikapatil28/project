import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useOrders } from "../context/OrdersContext.jsx";
import { useCheckout } from "../context/CheckoutContext.jsx";

const TABS = ["Profile", "Orders", "Wishlist", "Addresses"];

export default function Account() {
  const { user, profile, logout, updateProfile } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { orders } = useOrders();
  const { addresses, removeAddress } = useCheckout();
  const [tab, setTab] = useState("Profile");
  const [form, setForm] = useState({ name: "", phone: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({ name: profile?.full_name || user?.name || "", phone: profile?.phone || "" });
  }, [profile, user]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const myOrders = orders.filter((o) => o.userId === user.id);

  const initial = user.name?.[0]?.toUpperCase() || "V";

  const handleProfileSave = async (e) => {
    e.preventDefault();
    await updateProfile({ full_name: form.name, phone: form.phone });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span aria-current="page">My Account</span>
      </nav>

      <section className="section" style={{ paddingTop: 24 }}>
        <div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-avatar">{initial}</div>
            <h3>{user.name}</h3>
            <p>{user.email}</p>

            <nav className="account-nav">
              {TABS.map((t) => (
                <button
                  key={t}
                  className={tab === t ? "active" : ""}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
              <button className="danger" onClick={logout}>
                Log Out
              </button>
            </nav>
          </aside>

          <div className="account-panel">
            {tab === "Profile" && (
              <>
                <h2>Profile Details</h2>
                <form className="account-form-grid" onSubmit={handleProfileSave}>
                  <label className="field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    />
                  </label>
                  <label className="field">
                    <span>Email</span>
                    <input type="email" value={user.email} disabled />
                  </label>
                  <label className="field">
                    <span>Phone</span>
                    <input
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    />
                  </label>
                  <div style={{ alignSelf: "end", display: "flex", gap: 14, alignItems: "center" }}>
                    <button type="submit" className="btn btn-solid">
                      Save Changes
                    </button>
                    {saved && <span className="field-info">Saved ✓</span>}
                  </div>
                </form>
              </>
            )}

            {tab === "Orders" && (
              <>
                <h2>Order History</h2>
                {myOrders.length === 0 ? (
                  <div className="account-empty">
                    <p>You haven't placed any orders yet.</p>
                    <Link to="/categories" className="btn btn-solid" style={{ marginTop: 16 }}>
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  myOrders.map((order) => (
                    <div className="account-order" key={order.orderId}>
                      <div className="account-order__meta">
                        <p>
                          {order.items?.map((i) => i.name).join(", ") || "Order"}
                        </p>
                        <p>
                          Order #{order.orderId} ·{" "}
                          {order.placedAt ? new Date(order.placedAt).toLocaleDateString("en-IN") : ""} · ₹{" "}
                          {order.total}
                        </p>
                        {order.awb && <p>AWB: {order.awb}</p>}
                      </div>
                      <span className="order-status">{order.status}</span>
                    </div>
                  ))
                )}
              </>
            )}

            {tab === "Wishlist" && (
              <>
                <h2>Wishlist</h2>
                {wishlistItems.length === 0 ? (
                  <div className="account-empty">
                    <p>You haven't saved any pieces yet.</p>
                    <Link to="/categories" className="btn btn-solid" style={{ marginTop: 16 }}>
                      Browse Collection
                    </Link>
                  </div>
                ) : (
                  wishlistItems.map((item) => (
                    <div className="account-order" key={item.id}>
                      <div className="account-order__meta">
                        <p>{item.name}</p>
                        <p>₹ {item.price}</p>
                      </div>
                      <Link to={`/product/${item.id}`} className="btn btn-outline-maroon">
                        View
                      </Link>
                    </div>
                  ))
                )}
              </>
            )}

            {tab === "Addresses" && (
              <>
                <h2>Saved Addresses</h2>
                {addresses.length === 0 ? (
                  <div className="account-empty">
                    <p>No addresses saved yet — they'll appear here after your first checkout.</p>
                    <Link to="/categories" className="btn btn-solid" style={{ marginTop: 16 }}>
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  addresses.map((addr) => (
                    <div className="account-order" key={addr.id}>
                      <div className="account-order__meta">
                        <p>{addr.fullName}</p>
                        <p>
                          {addr.line1}, {addr.city}, {addr.state} – {addr.pincode}
                        </p>
                      </div>
                      <button className="btn btn-outline-maroon" onClick={() => removeAddress(addr.id)}>
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
