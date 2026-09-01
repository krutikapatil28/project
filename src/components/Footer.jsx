import { useState } from "react";
import { Link } from "react-router-dom";
import { InstagramIcon } from "./Icons.jsx";

const FOOTER_COLUMNS = [
  {
    title: "Know Us",
    links: [
      { label: "Our Story", to: "/about" },
      { label: "Testemonials", to: "/#testimonials" },
    ],
  },
  {
    title: "Shop By",
    links: [
      { label: "Best Selling Picks", to: "/best-sellers" },
      { label: "Categories", to: "/categories" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Shipping Policy", to: "/shipping-policy" },
      { label: "Jewllery Care", to: "/care-guide" },
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "Returns & Refund", to: "/returns-refund" },
      { label: "Terms & Conditions", to: "/terms-conditions" },
    ],
  },
  {
    title: "Support",
    info: [
      { label: "Email", value: "veehacollecions2026@gmail.com", href: "mailto:veehacollecions2026@gmail.com" },
      { label: "Customer care", value: "+91 8830505738", href: "tel:+918830505738" },
      { label: "Timings", value: "Mon-Sat : 10am to 6:30pm" },
    ],
  },
];

export default function Footer() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer__top">
          <Link to="/" className="footer__brand">
            <img src="/logo.png" alt="Veeha Collections" className="footer__logo-img" />
            <p>Premium Jewellery House Since 2026</p>
          </Link>

          <a
            href="https://instagram.com/veeha.collections"
            target="_blank"
            rel="noreferrer"
            className="footer__followers"
          >
            <span style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "flex-end" }}>
              <strong>5K+</strong>
              <InstagramIcon width={26} height={26} />
            </span>
            <span>Followers</span>
          </a>
        </div>

        <div className="footer__links">
          {FOOTER_COLUMNS.map((col, i) => {
            const isOpen = openIndex === i;
            return (
              <div className={`footer__col ${isOpen ? "open" : ""}`} key={col.title}>
                <button
                  type="button"
                  className="footer__col-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                >
                  <h4>{col.title}</h4>
                  <span className="footer__col-icon">{isOpen ? "\u2212" : "+"}</span>
                </button>
                <div className="footer__col-body">
                  <ul>
                    {col.links
                      ? col.links.map((link) => (
                          <li key={link.label}>
                            {link.to.startsWith("/") ? (
                              <Link to={link.to}>{link.label}</Link>
                            ) : (
                              <a href={link.to}>{link.label}</a>
                            )}
                          </li>
                        ))
                      : col.info.map((item) => (
                          <li key={item.label}>
                            {item.href ? (
                              <a href={item.href}>
                                {item.label} : {item.value}
                              </a>
                            ) : (
                              <span>
                                {item.label} : {item.value}
                              </span>
                            )}
                          </li>
                        ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="footer__divider">
          <span className="footer__divider-line" />
          <img src="/logo.png" alt="Veeha Collections" className="footer__mark" />
          <span className="footer__divider-line" />
        </div>
      </div>

      <div className="footer__bottom">
        © Copyright 2026 — Veeha Collections, All Rights Reserved.
      </div>
    </footer>
  );
}
