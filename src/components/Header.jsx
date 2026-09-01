import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MenuIcon,
  CloseIcon,
  SearchIcon,
  UserIcon,
  CartIcon,
  HeartIcon,
  PlusIcon,
  InstagramIcon,
  FacebookIcon,
} from "./Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { CATEGORIES } from "../data/products.js";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { user, openAuthModal } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const anchorRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (anchorRef.current && !anchorRef.current.contains(e.target)) {
        setOpen(false);
        setCategoriesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAccountClick = () => {
    if (user) navigate("/account");
    else openAuthModal("login");
  };

  const closeMenu = () => {
    setOpen(false);
    setCategoriesOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/collection?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
    }
  };

  const MARQUEE_ITEMS = ["Free Delivery Above ₹3000", "Secure Payments", "Easy Returns"];

  return (
    <>
      <div className="topbar">
        <div className="topbar__track" aria-hidden="false">
          <div className="topbar__group">
            {MARQUEE_ITEMS.map((item) => (
              <span key={item}>
                {item}
                <i className="topbar__dot" />
              </span>
            ))}
          </div>
          <div className="topbar__group" aria-hidden="true">
            {MARQUEE_ITEMS.map((item) => (
              <span key={item}>
                {item}
                <i className="topbar__dot" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <header className="header" id="home">
        <div className="container header__inner">
          <div className="nav-anchor" ref={anchorRef}>
            <button
              className="nav-toggle"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>

            <nav className={`nav-drawer ${open ? "open" : ""}`} aria-label="Primary">
              <ul className="nav-drawer__list">
                <li key="Home" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/" onClick={closeMenu}>
                      Home
                    </Link>
                  </div>
                </li>

                <li key="Bestselling Picks" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/best-sellers" onClick={closeMenu}>
                      Bestselling Picks
                    </Link>
                  </div>
                </li>

                <li key="Shop by Category" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/categories" onClick={closeMenu}>
                      Shop by Category
                    </Link>
                    <button
                      className={`nav-drawer__expand ${categoriesOpen ? "open" : ""}`}
                      aria-label="Toggle category list"
                      aria-expanded={categoriesOpen}
                      onClick={(e) => {
                        e.preventDefault();
                        setCategoriesOpen((v) => !v);
                      }}
                    >
                      <PlusIcon width={14} height={14} />
                    </button>
                  </div>
                  {categoriesOpen && (
                    <div className="nav-drawer__submenu">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={`/category/${cat.slug}`}
                          onClick={closeMenu}
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>

                <li key="Jewellery Care Guide" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/care-guide" onClick={closeMenu}>
                      Jewellery Care Guide
                    </Link>
                  </div>
                </li>

                <li key="What Are Customers Say" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/#testimonials" onClick={closeMenu}>
                      What Are Customers Say
                    </Link>
                  </div>
                </li>

                <li key="About Us" className="nav-drawer__row">
                  <div className="nav-drawer__item">
                    <Link to="/about" onClick={closeMenu}>
                      About Us
                    </Link>
                  </div>
                </li>
              </ul>

              <div className="nav-drawer__footer">
                <a
                  href="https://instagram.com/veeha.collections"
                  target="_blank"
                  rel="noreferrer"
                  className="nav-drawer__social"
                  aria-label="Instagram"
                >
                  <InstagramIcon width={16} height={16} />
                </a>
                <a
                  href="https://facebook.com/veeha.collections"
                  target="_blank"
                  rel="noreferrer"
                  className="nav-drawer__social"
                  aria-label="Facebook"
                >
                  <FacebookIcon width={16} height={16} />
                </a>
                <a href="mailto:veehacollecions2026@gmail.com" className="nav-drawer__email">
                  veehacollecions2026@gmail.com
                </a>
              </div>
            </nav>
          </div>

          <Link to="/" className="header__logo">
            <img src="/logo.png" alt="Veeha Collections" />
          </Link>

          <div className="header__actions">
            <button
              className="icon-circle search-toggle"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <SearchIcon width={19} height={19} />
            </button>

            <Link to="/wishlist" className="icon-circle" aria-label="Wishlist" style={{ position: "relative" }}>
              <HeartIcon width={19} height={19} />
              {wishlistItems.length > 0 && (
                <span className="badge">{wishlistItems.length}</span>
              )}
            </Link>

            <Link to="/cart" className="icon-circle cart-icon" aria-label="Cart" style={{ position: "relative" }}>
              <CartIcon width={19} height={19} />
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </Link>

            <button
              className="icon-circle"
              aria-label={user ? "Account" : "Log in"}
              onClick={handleAccountClick}
            >
              <UserIcon width={19} height={19} />
            </button>
          </div>
        </div>
      </header>

      <form
        className={`search-bar ${searchOpen ? "open" : ""}`}
        onSubmit={handleSearchSubmit}
        role="search"
      >
        <div className="container search-bar__inner">
          <SearchIcon width={18} height={18} />
          <input
            type="text"
            placeholder="Search for"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />
          <button
            type="button"
            className="search-bar__close"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            <CloseIcon width={18} height={18} />
          </button>
        </div>
      </form>
    </>
  );
}
