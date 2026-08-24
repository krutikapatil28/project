import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { heroPortrait } from "../assets.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function Hero() {
  const { getValue } = useSiteContent();
  const hero = getValue("hero", {});
  const heading = hero.heading || "Jewellery That Completes Every Look.";
  const subtext =
    hero.subtext ||
    "Discover handcrafted fashion jewellery designed to make every moment shine. From everyday elegance to statement pieces, find your perfect sparkle.";
  const caption = hero.caption || "Carry a legacy that never fades.";
  const captionTag = hero.captionTag || "#GoldLikeSilver";

  // `images` (array, set from the admin Hero Banner uploader) drives the
  // slider. Falls back to the older single `image` field, then to the
  // built-in default, so existing content keeps working.
  const images = useMemo(() => {
    if (Array.isArray(hero.images) && hero.images.length > 0) return hero.images;
    if (hero.image) return [hero.image];
    return [heroPortrait];
  }, [hero.images, hero.image]);

  const [slide, setSlide] = useState(0);

  useEffect(() => {
    setSlide((s) => (s >= images.length ? 0 : s));
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return undefined;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % images.length);
    }, 4500);
    return () => clearInterval(id);
  }, [images.length]);

  return (
    <section className="hero">
      <div className="hero__bg-shape" aria-hidden="true" />

      <div className="container hero__inner">
        <div>
          <h1 className="hero__title reveal">{heading}</h1>
          <p className="hero__subtitle">{subtext}</p>
          <div className="hero__cta">
            <Link to="/categories" className="btn btn-solid">
              Shop by Category
            </Link>
          </div>
        </div>

        <div className="hero__art-wrap">
          <div className="hero__art-arc" aria-hidden="true" />
          <div className="hero__art">
            {images.map((src, i) => (
              <img
                key={src + i}
                src={src}
                alt="Model wearing Veeha Collections jewellery"
                className={`hero__art-slide ${i === slide ? "active" : ""}`}
                loading={i === 0 ? "eager" : "lazy"}
                fetchpriority={i === 0 ? "high" : "auto"}
              />
            ))}
            <div className="hero__art-caption">
              <p>{caption}</p>
              <span>{captionTag}</span>
            </div>
          </div>

          {images.length > 1 && (
            <div className="hero__dots" role="tablist" aria-label="Hero slides">
              {images.map((_, i) => (
                <button
                  key={i}
                  role="tab"
                  aria-selected={slide === i}
                  aria-label={`Slide ${i + 1}`}
                  className={`hero__dot ${slide === i ? "active" : ""}`}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
