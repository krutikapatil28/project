import { useState } from "react";
import { ArrowLeft, ArrowRight, StarIcon, UserIcon } from "./Icons.jsx";
import { useSiteContent } from "../context/SiteContentContext.jsx";

const DEFAULT_REVIEWS = [
  {
    name: "Priya Sharma, Pune",
    quote:
      "Absolutely beautiful jewellery! The finish looks luxurious, it's lightweight, and even after weeks of use, it still shines like new.",
  },
  {
    name: "Anjali Mehta, Mumbai",
    quote:
      "The Blue Stone Necklace is stunning in person. Packaging felt premium and delivery was quick. Already eyeing my next piece!",
  },
  {
    name: "Sneha Rao, Bengaluru",
    quote:
      "Great value for the quality. I get compliments every time I wear the earrings. Veeha Collections is now my go-to for gifting too.",
  },
];

export default function Testimonials() {
  const { getValue } = useSiteContent();
  const REVIEWS = getValue("testimonials", DEFAULT_REVIEWS);
  const [index, setIndex] = useState(0);
  const review = REVIEWS[Math.min(index, REVIEWS.length - 1)];

  const prev = () => setIndex((i) => (i === 0 ? REVIEWS.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === REVIEWS.length - 1 ? 0 : i + 1));

  if (!review) return null;

  return (
    <section className="section" id="testimonials">
      <div className="container">
        <h2 className="section-heading reveal">Hear From Our Happy Customers !</h2>

        <div className="testimonial-row">
          <button className="icon-circle" aria-label="Previous testimonial" onClick={prev}>
            <ArrowLeft width={20} height={20} />
          </button>

          <div className="testimonial-card reveal">
            <div className="testimonial-avatar">
              <UserIcon width={20} height={20} />
            </div>
            <div className="testimonial-stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarIcon key={i} width={16} height={16} />
              ))}
            </div>
            <p className="testimonial-quote">&ldquo;{review.quote}&rdquo;</p>
            <p className="testimonial-name">{review.name}</p>
          </div>

          <button className="icon-circle" aria-label="Next testimonial" onClick={next}>
            <ArrowRight width={20} height={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
