import { Link } from "react-router-dom";
import { aboutPortrait } from "../assets.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function About() {
  const { getValue } = useSiteContent();
  const about = getValue("about", {});
  const heading = about.heading || "About Veeha Collections";
  const text =
    about.text ||
    "Veeha Jewellery was created with a simple vision—to make elegant, premium-quality fashion jewellery accessible for every woman. Every collection is thoughtfully selected to blend contemporary designs with timeless beauty, ensuring each piece becomes a cherished part of your wardrobe.";
  const image = about.image || aboutPortrait;

  return (
    <section className="section" id="about">
      <div className="container">
        <div className="about-panel">
          <div className="about-panel__art-wrap reveal reveal--left">
            <div className="about-panel__art">
              <img src={image} alt="Veeha Collections jewellery close-up" />
            </div>
          </div>

          <div className="about-panel__content reveal reveal--right">
            <h2 className="section-heading section-heading--light">{heading}</h2>
            <p className="about-panel__text">{text}</p>

            <Link to="/categories" className="btn btn-outline-cream">
              Explore Categories
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
