import { useState } from "react";

const STORAGE_KEY = "veeha_admin_settings";

const defaultSettings = {
  supportEmail: "veehacollecions2026@gmail.com",
  supportPhone: "+91 8830505738",
  timings: "Mon-Sat : 10am to 6:30pm",
  freeShippingAbove: 3000,
  instagramHandle: "veeha.collections",
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export default function AdminSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      /* storage unavailable — ignore */
    }
  };

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Settings</h1>
      <p className="admin-page__note">
        These are stored locally in this browser for now — hook this up to a
        real settings table once the backend is in place so they apply
        site-wide for every visitor.
      </p>

      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h2>Store Contact & Policies</h2>
        <div className="admin-form__grid">
          <label>
            Support Email
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            />
          </label>
          <label>
            Support Phone
            <input
              type="text"
              value={settings.supportPhone}
              onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
            />
          </label>
          <label>
            Support Timings
            <input
              type="text"
              value={settings.timings}
              onChange={(e) => setSettings({ ...settings, timings: e.target.value })}
            />
          </label>
          <label>
            Free Shipping Above (₹)
            <input
              type="number"
              min="0"
              value={settings.freeShippingAbove}
              onChange={(e) =>
                setSettings({ ...settings, freeShippingAbove: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Instagram Handle
            <input
              type="text"
              value={settings.instagramHandle}
              onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
            />
          </label>
        </div>

        <div className="checkout-actions">
          <button type="submit" className="btn btn-solid">
            Save Settings
          </button>
          {saved && <span className="admin-form__saved">Saved ✓</span>}
        </div>
      </form>
    </div>
  );
}
