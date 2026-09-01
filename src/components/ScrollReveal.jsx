import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollReveal() {
  const location = useLocation();

  useEffect(() => {
    let observer;

    const setupObserver = () => {
      if (!("IntersectionObserver" in window)) {
        document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => el.classList.add("in-view"));
        return null;
      }

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
      );

      document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => io.observe(el));
      return io;
    };

    observer = setupObserver();

    // Content that loads asynchronously (e.g. products fetched from Supabase)
    // can mount .reveal elements well after this effect first runs — watch
    // the page for new ones and start observing those too, so a section
    // that only renders once data arrives doesn't get stuck invisible.
    const mutationObserver = new MutationObserver(() => {
      if (!observer) return;
      document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => observer.observe(el));
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    // Failsafe: content should never stay permanently invisible even if
    // something above is missed — force-reveal anything still hidden after
    // a few seconds.
    const failsafe = setTimeout(() => {
      document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => el.classList.add("in-view"));
    }, 4000);

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      clearTimeout(failsafe);
    };
  }, [location.pathname]);

  return null;
}
