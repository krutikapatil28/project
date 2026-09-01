import { useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import {
  GridIcon,
  PackageIcon,
  ClipboardIcon,
  UsersIcon,
  SettingsIcon,
  ImageIcon,
  TagIcon,
  LogOutIcon,
  MenuIcon,
  CloseIcon,
} from "../components/Icons.jsx";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: GridIcon, end: true },
  { to: "/admin/products", label: "Products", icon: PackageIcon },
  { to: "/admin/orders", label: "Orders", icon: ClipboardIcon },
  { to: "/admin/customers", label: "Customers", icon: UsersIcon },
  { to: "/admin/content", label: "Homepage Content", icon: ImageIcon },
  { to: "/admin/coupons", label: "Coupons", icon: TagIcon },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export default function AdminLayout() {
  const { admin, ready, logout } = useAdminAuth();
  const [navOpen, setNavOpen] = useState(false);

  if (!ready) {
    return <div className="admin-shell admin-shell--loading">Checking admin access…</div>;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="admin-shell">
      <header className="admin-mobile-topbar">
        <Link to="/admin" className="admin-sidebar__brand">
          <img src="/logo.png" alt="Veeha Collections" />
          <span>Admin</span>
        </Link>
        <button
          type="button"
          className="admin-mobile-topbar__toggle"
          aria-label={navOpen ? "Close menu" : "Open menu"}
          aria-expanded={navOpen}
          onClick={() => setNavOpen((v) => !v)}
        >
          {navOpen ? <CloseIcon width={22} height={22} /> : <MenuIcon width={22} height={22} />}
        </button>
      </header>

      {navOpen && (
        <div className="admin-nav-overlay" onClick={() => setNavOpen(false)} aria-hidden="true" />
      )}

      <aside className={`admin-sidebar ${navOpen ? "admin-sidebar--open" : ""}`}>
        <Link to="/admin" className="admin-sidebar__brand admin-sidebar__brand--desktop">
          <img src="/logo.png" alt="Veeha Collections" />
          <span>Admin</span>
        </Link>

        <nav className="admin-sidebar__nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-sidebar__link ${isActive ? "active" : ""}`}
              onClick={() => setNavOpen(false)}
            >
              <item.icon width={18} height={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="admin-sidebar__logout" onClick={logout}>
          <LogOutIcon width={18} height={18} />
          Log Out
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <span>Welcome back, {admin.email}</span>
          <Link to="/" className="admin-topbar__view-site">
            View Site ↗
          </Link>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
