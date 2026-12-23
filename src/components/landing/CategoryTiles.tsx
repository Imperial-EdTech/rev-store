import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { whatsappLink } from "@/lib/contact";

/** `open` is the photo's width in the wide tile, `closed` how much it shrinks in a narrow one. */
const TILES = [
  { label: "Laptops", cta: "Shop laptops", id: "laptops", img: "/landing/category-laptop.webp", w: 883, h: 726, open: 316, closed: 0.56 },
  { label: "Tablets", cta: "Shop tablets", id: "tablets", img: "/design/tile-tablets.webp", w: 554, h: 815, open: 166, closed: 0.76 },
  {
    label: "Mini PCs",
    cta: "Shop mini PCs",
    id: "mini-pcs",
    img: "/landing/category-mini-pc.webp",
    w: 629,
    h: 760,
    open: 212,
    closed: 0.68,
  },
  {
    label: "All-in-Ones",
    cta: "Shop all-in-ones",
    id: "all-in-ones",
    img: "/landing/category-all-in-one.webp",
    w: 900,
    h: 789,
    open: 330,
    closed: 0.55,
  },
  {
    label: "Interactive boards",
    cta: "Shop boards",
    id: "boards",
    img: "/design/tile-boards.webp",
    w: 900,
    h: 631,
    open: 370,
    closed: 0.46,
  },
];

/** Shop by category. The tile under the pointer (or keyboard focus) grows and turns red; Laptops is open at rest. */
export function CategoryTiles() {
  return (
    <section className="rv-section rv-wrap ld-cat-shop" id="shop">
      <h2 className="rv-h2">Shop by category</h2>
      <div className="ld-cat-cats">
        {TILES.map((t) => (
          <Link className="ld-cat-cat" href={`/products?category=${t.id}`} key={t.id}>
            <span aria-hidden className="ld-cat-red" />
            <svg aria-hidden className="ld-cat-ground" preserveAspectRatio="none" viewBox="0 0 700 200">
              <path d="M0 40C140 6 270 56 400 30S610 10 700 34V200H0Z" fill="#fff" opacity=".5" />
              <path d="M0 62C160 28 300 78 440 52S620 38 700 60V200H0Z" fill="var(--z-snow)" />
            </svg>
            <Image alt="" height={t.h} src={t.img} style={{ "--w": `${t.open}px`, "--s": t.closed } as CSSProperties} width={t.w} />
            <strong>{t.label}</strong>
            <span className="ld-cat-cta">{t.cta}</span>
          </Link>
        ))}
      </div>
      <div className="ld-bulk">
        <div>
          <h3>Buying for a school or a team?</h3>
          <p>Tell us how many you need and we will send you a quote.</p>
        </div>
        <a
          className="rv-btn"
          href={whatsappLink("Hi Revrica, I would like a bulk quote for a school or team.")}
          rel="noopener noreferrer"
          target="_blank"
        >
          Request a bulk quote
        </a>
      </div>
    </section>
  );
}
