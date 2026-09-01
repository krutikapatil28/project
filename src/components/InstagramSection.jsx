import { LIFESTYLE_IMAGES } from "../productImages.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function InstagramSection() {
  const { getValue } = useSiteContent();
  const insta = getValue("instagram", {});
  const handle = insta.handle || "veeha.collections";
  const url = insta.url || `https://instagram.com/${handle}`;
  const image = insta.image || LIFESTYLE_IMAGES.modelBlueStones;

  return (
    <section className="section insta-section">
      <div className="container">
        <h2 className="section-heading reveal">Our Instagram</h2>

        <div className="insta-footer">
          <a href={url} target="_blank" rel="noreferrer" className="btn btn-outline-maroon">
            @{handle}
          </a>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="insta-hero reveal"
          aria-label="Visit Veeha Collections on Instagram"
        >
          <img src={image} alt="" className="insta-hero__bg" loading="lazy" />
          <div className="insta-hero__overlay">
            <h3>Follow for Latest Instagram Collection</h3>
            <span className="btn btn-outline-cream">Visit Our Instagram</span>
          </div>
        </a>
      </div>
    </section>
  );
}
