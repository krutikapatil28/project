import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useOrders } from "../context/OrdersContext.jsx";
import { useCheckout } from "../context/CheckoutContext.jsx";

const TABS = ["Profile", "Orders", "Wishlist", "Addresses"];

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

export default function Account() {
  const { user, profile, logout, updateProfile } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { orders } = useOrders();
  const { addresses, addAddress, updateAddress, removeAddress } = useCheckout();
  const [tab, setTab] = useState("Profile");
  const [form, setForm] = useState({ name: "", phone: "" });
  const [saved, setSaved] = useState(false);

  const [addressForm, setAddressForm] = useState(null); // null = hidden, object = editing/adding
  const [editingId, setEditingId] = useState(null);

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

  const openAddForm = () => {
    setEditingId(null);
    setAddressForm({ ...emptyAddress, fullName: form.name, email: user.email || "" });
  };

  const openEditForm = (addr) => {
    setEditingId(addr.id);
    setAddressForm({ ...emptyAddress, ...addr });
  };

  const closeAddressForm = () => {
    setAddressForm(null);
    setEditingId(null);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (
      !addressForm.fullName ||
      !addressForm.phone ||
      !addressForm.email ||
      !addressForm.line1 ||
      !addressForm.city ||
      !addressForm.state ||
      !addressForm.pincode
    ) {
      return;
    }
    if (editingId) {
      await updateAddress(editingId, addressForm);
    } else {
      await addAddress(addressForm);
    }
    closeAddressForm();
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
                <div className="review-row" style={{ marginBottom: 8 }}>
                  <h2 style={{ margin: 0 }}>Saved Addresses</h2>
                  {!addressForm && (
                    <button type="button" className="btn btn-outline-maroon" onClick={openAddForm}>
                      + Add New Address
                    </button>
                  )}
                </div>

                {addressForm && (
                  <form className="address-form" onSubmit={handleAddressSubmit} style={{ marginBottom: 24 }}>
                    <div className="address-form__grid">
                      <label>
                        Address Label
                        <select
                          value={addressForm.label}
                          onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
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
                          value={addressForm.fullName}
                          onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        Phone Number
                        <input
                          type="tel"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        Email
                        <input
                          type="email"
                          value={addressForm.email}
                          onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                          required
                        />
                      </label>
                      <label className="address-form__full">
                        Address Line 1
                        <input
                          type="text"
                          value={addressForm.line1}
                          onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                          required
                        />
                      </label>
                      <label className="address-form__full">
                        Address Line 2 (optional)
                        <input
                          type="text"
                          value={addressForm.line2}
                          onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                        />
                      </label>
                      <label>
                        Landmark (optional)
                        <input
                          type="text"
                          value={addressForm.landmark}
                          onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                        />
                      </label>
                      <label>
                        City
                        <input
                          type="text"
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        State
                        <input
                          type="text"
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        Pincode
                        <input
                          type="text"
                          value={addressForm.pincode}
                          onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                          required
                        />
                      </label>
                    </div>
                    <div className="checkout-actions">
                      <button type="submit" className="btn btn-solid">
                        {editingId ? "Save Changes" : "Save Address"}
                      </button>
                      <button type="button" className="btn btn-outline-maroon" onClick={closeAddressForm}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <div className="account-empty">
                    <p>No addresses saved yet — add one above, or they'll appear here after your first checkout.</p>
                  </div>
                ) : (
                  addresses.map((addr) => (
                    <div className="account-order" key={addr.id}>
                      <div className="account-order__meta">
                        <p>
                          <strong>{addr.fullName}</strong>
                          {addr.label && <span className="address-option__label">{addr.label}</span>}
                        </p>
                        <p>
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} – {addr.pincode}
                        </p>
                        <p>{addr.phone}{addr.email ? ` · ${addr.email}` : ""}</p>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-outline-maroon" onClick={() => openEditForm(addr)}>
                          Edit
                        </button>
                        <button className="btn btn-outline-maroon" onClick={() => removeAddress(addr.id)}>
                          Remove
                        </button>
                      </div>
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
