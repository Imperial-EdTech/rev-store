"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Ornament, Snow } from "@/components/Festive";
import { GalleryStrip } from "@/components/home/GalleryStrip";
import { StoreCard } from "@/components/shop/StoreCard";
import { formatNaira, getProduct } from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";

const ORION = getProduct("orion")!;
const AELIA = getProduct("aelia")!;

type Slide = {
  bg: string;
  eyebrow: string;
  title: string;
  body: ReactNode;
  cta: { label: string; href: string; tone: "gold" | "white" };
  media: ReactNode;
  ornament?: [string, string];
};

const laptopImg = (
  <Image alt="Rev Orion laptop" height={400} priority sizes="540px" src="/devices/rev_orion_laptop.png" style={{ right: "11%", top: "46%", marginTop: -215, width: 540 }} width={540} />
);
const tabImg = (
  <Image alt="Back of the Rev Tab" height={380} priority sizes="300px" src="/devices/rev_tablet.png" style={{ right: "17%", top: "46%", marginTop: -190, height: 380, width: "auto" }} width={260} />
);
const bulkImg = (
  <Image alt="Rev laptops for schools and teams" height={400} sizes="500px" src="/devices/catalog/pr5-14r5.webp" style={{ right: "8%", top: "46%", marginTop: -200, width: 500, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.38))" }} width={500} />
);

function slides(sale: boolean): Slide[] {
  const bulk: Slide = {
    bg: "#7A1820",
    eyebrow: sale ? "Gifting a school or a team?" : "Buying for a school or a team?",
    title: "Order in bulk and get a quote",
    body: "Tell us the quantity and we will send you a quote for laptops, tablets, mini PCs and boards.",
    cta: { label: "Request a bulk quote", href: "/apply/school", tone: "white" },
    media: bulkImg,
  };
  if (sale) {
    return [
      {
        bg: "#4A0E10",
        eyebrow: "Rev Christmas Sale",
        title: "20% off Rev laptops for work and school",
        body: (
          <>
            Rev Orion 12″ from <strong>{formatNaira(ORION.price!)}</strong>, Rev Aelia 14″ from <strong>{formatNaira(AELIA.price!)}</strong>.
          </>
        ),
        cta: { label: "Shop the sale", href: "/products?category=laptops", tone: "gold" },
        media: laptopImg,
        ornament: ["20%", "off"],
      },
      {
        bg: "#0E3B2B",
        eyebrow: "First 10 to register",
        title: "Get a free Rev Tab 10″",
        body: "A 10″ Android tablet, free for the first ten people to register for the sale.",
        cta: { label: "Claim a spot", href: "/sale", tone: "gold" },
        media: tabImg,
        ornament: ["Free", "Rev Tab"],
      },
      bulk,
    ];
  }
  return [
    {
      bg: "#4A0E10",
      eyebrow: "Rev laptops",
      title: "Laptops made for work and school",
      body: (
        <>
          Rev Orion 12″ at <strong>{formatNaira(ORION.price!)}</strong> and Rev Aelia 14″ at <strong>{formatNaira(AELIA.price!)}</strong>, with Windows 11.
        </>
      ),
      cta: { label: "Shop laptops", href: "/products?category=laptops", tone: "gold" },
      media: laptopImg,
    },
    {
      bg: "#0E3B2B",
      eyebrow: "Rev Tab",
      title: "A tablet for lessons and homework",
      body: "10″ Android tablets with a full day of battery.",
      cta: { label: "Shop tablets", href: "/products?category=tablets", tone: "gold" },
      media: tabImg,
    },
    bulk,
  ];
}

function Carousel({ sale, christmas }: { sale: boolean; christmas: boolean }) {
  const list = slides(sale);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const touchX = useRef<number | null>(null);
  const go = useCallback((n: number) => setI((n + list.length) % list.length), [list.length]);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (paused || reduced) return;
    const id = setInterval(() => setI((c) => (c + 1) % list.length), 6000);
    return () => clearInterval(id);
  }, [paused, reduced, list.length]);

  return (
    <section
      aria-label="Offers"
      aria-roledescription="carousel"
      className="rv-hero"
      onBlur={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
        setPaused(false);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      style={{ display: "grid" }}
    >
      {list.map((s, n) => (
        <div
          aria-hidden={n !== i}
          aria-label={`${n + 1} of ${list.length}`}
          aria-roledescription="slide"
          className="rv-slide"
          key={s.title}
          style={{ background: s.bg, gridArea: "1 / 1", opacity: n === i ? 1 : 0, transition: "opacity .4s", pointerEvents: n === i ? "auto" : "none" }}
        >
          <div className="rv-slide-glow" />
          <div className="rv-slide-inner">
            <div className="rv-slide-text">
              <span className="rv-slide-eyebrow">{s.eyebrow}</span>
              {n === 0 ? <h1>{s.title}</h1> : <h2 style={{ fontSize: 56, lineHeight: 1.1, fontWeight: 800 }} className="rv-slide-h2">{s.title}</h2>}
              <p>{s.body}</p>
              <Link className={`rv-btn ${s.cta.tone === "white" ? "rv-btn-white" : "rv-btn-gold"}`} href={s.cta.href} tabIndex={n === i ? 0 : -1} style={{ padding: "18px 34px", fontSize: 16 }}>
                {s.cta.label}
              </Link>
            </div>
            <div className="rv-slide-media">{s.media}</div>
          </div>
          {christmas && s.ornament && <Ornament bottom={s.ornament[1]} top={s.ornament[0]} />}
        </div>
      ))}
      {christmas && <Snow />}
      <button aria-label="Previous offer" className="rv-arrow" onClick={() => go(i - 1)} style={{ left: 8 }} type="button">
        <ChevronLeft aria-hidden size={22} />
      </button>
      <button aria-label="Next offer" className="rv-arrow" onClick={() => go(i + 1)} style={{ right: 8 }} type="button">
        <ChevronRight aria-hidden size={22} />
      </button>
      <div className="rv-dots">
        {list.map((s, n) => (
          <button aria-current={n === i} aria-label={`Show offer ${n + 1}`} key={s.title} onClick={() => go(n)} type="button" />
        ))}
      </div>
    </section>
  );
}

/** One flip card. When the number changes the old digit folds down. */
function Digit({ value }: { value: string }) {
  const prev = useRef(value);
  const [old, setOld] = useState<string | null>(null);
  useEffect(() => {
    if (prev.current !== value) {
      setOld(prev.current);
      prev.current = value;
      const t = setTimeout(() => setOld(null), 650);
      return () => clearTimeout(t);
    }
  }, [value]);
  return (
    <div className="rv-digit">
      {value}
      <i />
      <b />
      {old !== null && (
        <span className="rv-flap" style={{ animationIterationCount: 1, animationDuration: ".6s", animationFillMode: "forwards" }}>
          <span>{old}</span>
        </span>
      )}
    </div>
  );
}

function Counters() {
  const { ready, left } = useSale(1000);
  const [spots, setSpots] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/sale/spots", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && typeof d.spotsLeft === "number" && setSpots(d.spotsLeft))
        .catch(() => {});
    load();
    const id = setInterval(load, 30_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const pad = (n: number) => (ready ? String(n).padStart(2, "0") : "--");
  const units: [string, string][] = [
    [pad(left.days), "days"],
    [pad(left.hours), "hours"],
    [pad(left.mins), "minutes"],
    [pad(left.secs), "seconds"],
  ];
  return (
    <div className="rv-wrap">
      <div aria-label="Sale counters" className="rv-counters" role="region">
        <section aria-label="Sale countdown" className="rv-cd">
          <div>
            <h2>Christmas Sale closes in</h2>
            <p>Ends Tuesday, 22 December 2026</p>
          </div>
          <div className="rv-cd-units" role="timer">
            {units.map(([v, label]) => (
              <div className="rv-cd-unit" key={label}>
                <div aria-label={`${v} ${label}`} className="rv-flip">
                  <Digit value={v[0]} />
                  <Digit value={v[1]} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
        <section aria-label="Free Rev Tabs" className="rv-tabs">
          <Image alt="Rev Tab" height={120} src="/devices/rev_tablet.png" width={80} />
          <div className="rv-tabs-body">
            <h2>Free Rev Tabs left</h2>
            <p>Updates live</p>
            <Link className="rv-btn rv-btn-gold" href="/sale">
              {spots === 0 ? "See the sale" : "Claim a spot"}
            </Link>
          </div>
          <div aria-live="polite" className="rv-tabs-count">
            <strong>{spots ?? "–"}</strong>
            <br />
            <span>of {FREE_TAB_SPOTS}</span>
          </div>
        </section>
      </div>
    </div>
  );
}

const TILES = [
  { label: "Laptops", cta: "Shop laptops", href: "/products?category=laptops", img: "/devices/rev_orion_laptop.png", bg: "#6B2A2E" },
  { label: "Tablets", cta: "Shop tablets", href: "/products?category=tablets", img: "/devices/rev_tablet.png", bg: "#0E3B2B" },
  { label: "Mini PCs", cta: "Shop mini PCs", href: "/products?category=mini-pcs", img: "/devices/catalog/db19c-i5.webp", bg: "#2A2D33" },
  { label: "All-in-Ones", cta: "Shop all-in-ones", href: "/products?category=all-in-ones", img: "/devices/catalog/sh4-2731.webp", bg: "#1B2436" },
];

function Categories() {
  return (
    <section className="rv-section rv-wrap">
      <h2 className="rv-h2">Shop by category</h2>
      <div className="rv-cats">
        {TILES.map((t) => (
          <Link className="rv-cat" href={t.href} key={t.label} style={{ background: t.bg }}>
            <div className="rv-cat-bg">
              <Image alt="" fill sizes="(max-width: 900px) 50vw, 480px" src={t.img} style={{ objectFit: "contain", objectPosition: "75% 62%", padding: "70px 24px 80px" }} />
            </div>
            <div className="rv-cat-shade" />
            <strong>{t.label}</strong>
            <span className="rv-cat-cta">{t.cta}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Deals({ sale }: { sale: boolean }) {
  const laptops = ["orion", "aelia", "pr5-14r5", "dn79c-140m-csr02"].map((id) => getProduct(id)!).filter(Boolean);
  const shown = sale ? laptops.slice(0, 2) : laptops;
  return (
    <section className="rv-section rv-wrap">
      <div className="rv-sec-head">
        <h2 className="rv-h2">{sale ? "Christmas deals" : "Popular laptops"}</h2>
        <Link className="rv-link" href="/products?category=laptops">
          See all laptops
        </Link>
      </div>
      <div className={sale ? "rv-grid2" : "rv-grid4"} style={sale ? { maxWidth: 960 } : undefined}>
        {shown.map((p) => (
          <StoreCard
            blurb={p.id === "orion" ? "Compact and light, for teachers who move between classrooms." : p.id === "aelia" ? "More screen for administrators and senior staff." : undefined}
            key={p.id}
            product={p}
            showChips={sale}
          />
        ))}
      </div>
    </section>
  );
}

function PhotoBand() {
  return (
    <section className="rv-photoband" style={{ marginTop: 96 }}>
      <div className="rv-photoband-inner">
        <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 18 }}>
          <h2 style={{ fontFamily: "Sora, sans-serif" }}>Built for the way Nigeria works and learns</h2>
          <p>Every Rev comes with local support in Ikeja, Lagos and on WhatsApp.</p>
          <div>
            <a className="rv-btn rv-btn-white" href={whatsappLink("Hi Revrica, I have a question about RevStore.")} rel="noopener noreferrer" target="_blank">
              Talk to us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The home page, in the order of the Christmas design. The Christmas parts come off by date (see lib/sale.ts). */
export function HomeSections() {
  const { active: sale, christmas } = useSale();
  return (
    <main className="rv-main">
      <Carousel christmas={christmas} sale={sale} />
      {sale && <Counters />}
      <Deals sale={sale} />
      <Categories />
      <GalleryStrip />
      <PhotoBand />
    </main>
  );
}
