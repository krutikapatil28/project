import { useState } from "react";
import { useCoupons } from "../context/CouponsContext.jsx";
import { TrashIcon } from "../components/Icons.jsx";

export default function AdminCoupons() {
  const { coupons, loading, addCoupon, updateCoupon, deleteCoupon } = useCoupons();
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(10);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    setError("");
    try {
      await addCoupon({ code, discountPercent: Number(discountPercent) });
      setCode("");
      setDiscountPercent(10);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Coupon Codes</h1>
      <p className="admin-page__note">
        Create any codes you like — shoppers can only apply a code that exists here and is
        active. Deactivate a code instead of deleting it if you just want to pause it temporarily.
      </p>

      <form className="admin-card admin-form" onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <h2>Add a Coupon</h2>
        {error && <p className="checkout-error">{error}</p>}
        <div className="admin-form__grid">
          <label>
            Code
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. FESTIVE20"
              required
            />
          </label>
          <label>
            Discount %
            <input
              type="number"
              min={1}
              max={90}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              required
            />
          </label>
        </div>
        <div className="checkout-actions">
          <button type="submit" className="btn btn-solid" disabled={saving}>
            {saving ? "Adding…" : "Add Coupon"}
          </button>
        </div>
      </form>

      <div className="admin-card">
        {loading ? (
          <p className="admin-empty-state">Loading…</p>
        ) : coupons.length === 0 ? (
          <p className="admin-empty-state">No coupons yet — add one above.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td>
                      <strong>{c.code}</strong>
                    </td>
                    <td>{c.discountPercent}%</td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge admin-badge--toggle ${c.active ? "in" : "out"}`}
                        onClick={() => updateCoupon(c.code, { active: !c.active }).catch(() => {})}
                      >
                        {c.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        aria-label="Delete"
                        onClick={() => {
                          if (window.confirm(`Delete coupon "${c.code}"? This can't be undone.`)) {
                            deleteCoupon(c.code).catch(() => {});
                          }
                        }}
                      >
                        <TrashIcon width={16} height={16} />
                      </button>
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
