import { craftedShineImage } from "../assets.js";

export default function CraftedToShine() {
  return (
    <div className="container section">
      <div className="brand-story">
        <div className="reveal reveal--left">
          <h2>Crafted to Shine Everyday</h2>
          <p>
            Veeha Jewellery was created with a simple vision—to make
            elegant, premium-quality fashion jewellery accessible for every
            woman. Every collection is thoughtfully selected to blend
            contemporary designs with timeless beauty, ensuring each piece
            becomes a cherished part of your wardrobe.
          </p>
          <p>
            Whether you're dressing for everyday elegance or celebrating
            life's biggest moments, Veeha Jewellery is designed to make
            every look unforgettable.
          </p>
        </div>
        <div className="brand-story__img reveal reveal--right">
          <img src={craftedShineImage} alt="Veeha Collections craftsmanship" loading="lazy" />
        </div>
      </div>
    </div>
  );
}
