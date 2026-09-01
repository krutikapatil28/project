import { Link } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { heroPortrait } from "../assets.js";
import { useSiteContent } from "../context/SiteContentContext.jsx";

export default function Hero() {
  const { getValue } = useSiteContent();
  const hero = getValue("hero", {});
  const heading = hero.heading || "Jewellery That Completes Every Look.";
  const subtext =
    hero.subtext ||
    "Discover handcrafted fashion jewellery designed to make every moment shine. From everyday elegance to statement pieces, find your perfect sparkle.";

  // `images` (array, set from the admin Hero Banner uploader) drives the
  // slider — each slide is either a photo or a short video. Falls back to
  // the older single `image` field, then to the built-in default, so
  // existing content keeps working. Legacy entries are plain URL strings
  // (always images); newer entries are { url, type: "image" | "video" }.
  const slides = useMemo(() => {
    const raw =
      Array.isArray(hero.images) && hero.images.length > 0
        ? hero.images
        : hero.image
        ? [hero.image]
        : [{ url: heroPortrait, type: "image" }];
    return raw.map((item) => (typeof item === "string" ? { url: item, type: "image" } : item));
  }, [hero.images, hero.image]);

  const [slide, setSlide] = useState(0);
  const videoRefs = useRef([]);

  useEffect(() => {
    setSlide((s) => (s >= slides.length ? 0 : s));
  }, [slides.length]);

  // Auto-advance the slider. Video slides get a bit longer on screen than
  // photos so a short clip has a chance to actually play through.
  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const current = slides[slide];
    const duration = current?.type === "video" ? 8000 : 4500;
    const id = setTimeout(() => {
      setSlide((s) => (s + 1) % slides.length);
    }, duration);
    return () => clearTimeout(id);
  }, [slide, slides]);

  // Only the visible slide's video should actually play — keeps every
  // other video paused (muted videos still take real bandwidth to decode
  // while "playing" in the background otherwise).
  useEffect(() => {
    videoRefs.current.forEach((videoEl, i) => {
      if (!videoEl) return;
      if (i === slide) {
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {
          /* autoplay can be blocked before user interaction — harmless */
        });
      } else {
        videoEl.pause();
      }
    });
  }, [slide]);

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
            {slides.map((item, i) =>
              item.type === "video" ? (
                <video
                  key={item.url + i}
                  ref={(el) => (videoRefs.current[i] = el)}
                  src={item.url}
                  className={`hero__art-slide ${i === slide ? "active" : ""}`}
                  muted
                  loop
                  playsInline
                  preload={i === 0 ? "auto" : "none"}
                />
              ) : (
                <img
                  key={item.url + i}
                  src={item.url}
                  alt="Model wearing Veeha Collections jewellery"
                  className={`hero__art-slide ${i === slide ? "active" : ""}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchpriority={i === 0 ? "high" : "auto"}
                />
              )
            )}
          </div>

          {slides.length > 1 && (
            <div className="hero__dots" role="tablist" aria-label="Hero slides">
              {slides.map((_, i) => (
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
