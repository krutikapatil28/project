import { craftedShineImage } from "../assets.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function CraftedToShine() {
  const { getValue } = useSiteContent();
  const content = getValue("craftedToShine", {});

  const heading = content.heading || "Crafted to Shine Everyday";
  const text1 =
    content.text1 ||
    "Veeha Jewellery was created with a simple vision—to make elegant, premium-quality fashion jewellery accessible for every woman. Every collection is thoughtfully selected to blend contemporary designs with timeless beauty, ensuring each piece becomes a cherished part of your wardrobe.";
  const text2 =
    content.text2 ||
    "Whether you're dressing for everyday elegance or celebrating life's biggest moments, Veeha Jewellery is designed to make every look unforgettable.";
  const image = content.image || craftedShineImage;

  return (
    <div className="container section">
      <div className="brand-story">
        <div className="reveal reveal--left">
          <h2>{heading}</h2>
          <p>{text1}</p>
          <p>{text2}</p>
        </div>
        <div className="brand-story__img reveal reveal--right">
          <img src={image} alt="Veeha Collections craftsmanship" loading="lazy" />
        </div>
      </div>
    </div>
  );
}
