"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Elements that fade and rise as they scroll into view. They are tagged here, after hydration, and only when they sit
 * below the fold, so nothing flashes. Anything already on screen is left alone (the hero has its own entrance).
 */
const TARGETS = [
  ".rv-sec-head",
  ".rv-section > *:not(.rv-sec-head)",
  ".rv-grid4 > *",
  ".rv-grid3 > *",
  ".rv-grid2 > *",
  ".rv-cat",
  ".rv-counters > *",
  ".rv-vstrip",
  ".rv-band-white .rv-wrap",
  ".rv-photoband-inner > *",
  ".rv-s360-text > *",
  ".rv-s360-photo",
  ".rv-revlock-text > *",
  ".rv-revlock-visual .rv-rl",
  ".rv-revlock-visual .rv-bubble",
  ".rv-revlock-visual .rv-rl-row",
  ".rv-dgrid > .rv-dc",
  ".rv-share .rv-wrap > *",
  ".rv-wall a",
  ".rv-news-inner > *",
  ".rv-footer-cols > *",
  ".rv-pdp > *",
  ".rv-two > *",
  ".rv-factrow",
  ".rv-feature",
  ".rv-youtube",
  ".rv-faq-q",
  "main.rv-wrap > section",
].join(",");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            el.classList.add("rv-in");
            io.unobserve(el);
            // Once it has settled, drop the reveal styles so hover effects on the element are not delayed.
            window.setTimeout(() => {
              el.classList.remove("rv-reveal", "rv-in");
              el.style.removeProperty("--d");
            }, 1400);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const tag = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.rv) return;
        el.dataset.rv = "1";
        if (el.getBoundingClientRect().top < vh * 0.98) return;
        const sibs = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 90}ms`);
        el.classList.add("rv-reveal");
        io.observe(el);
      });
    };

    let t = 0;
    const schedule = () => {
      window.clearTimeout(t);
      t = window.setTimeout(tag, 60);
    };
    schedule();
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(t);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
