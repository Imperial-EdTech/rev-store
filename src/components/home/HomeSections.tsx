"use client";

import { ChevronLeft, ChevronRight, Headset, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Ornament, Snow } from "@/components/Festive";
import { GalleryStrip } from "@/components/home/GalleryStrip";
import { StoreCard } from "@/components/shop/StoreCard";
import { formatNaira, getProduct } from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { SOCIAL } from "@/lib/gallery";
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
  <Image alt="Rev Orion laptop" height={400} priority sizes="540px" src="/design/hero-orion.webp" style={{ right: "11%", top: "46%", marginTop: -215, width: 540 }} width={540} />
);
const tabImg = (
  <Image alt="Back of the Rev Tab" height={380} priority sizes="300px" src="/design/rev-tab-back.webp" style={{ right: "17%", top: "46%", marginTop: -190, height: 380, width: "auto" }} width={260} />
);
const bulkImg = (
  <>
    <Image alt="" className="rv-slide-extra" height={150} sizes="190px" src="/design/mini-pc-cutout.webp" style={{ right: "40%", bottom: 84, width: 190, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.38))" }} width={190} />
    <Image alt="Rev Nova laptop" height={400} sizes="500px" src="/design/rev-nova.webp" style={{ right: "8%", top: "46%", marginTop: -200, width: 500, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.38))" }} width={500} />
  </>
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
    >
      <div className="rv-track" style={{ transform: `translateX(-${i * 100}%)` }}>
      {list.map((s, n) => (
        <div
          aria-hidden={n !== i}
          aria-label={`${n + 1} of ${list.length}`}
          aria-roledescription="slide"
          className={`rv-slide${n === i ? " is-active" : ""}`}
          key={s.title}
          style={{ background: s.bg, pointerEvents: n === i ? "auto" : "none" }}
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
      </div>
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
          <div className="rv-cd-head">
            <GiftIcon />
            <div>
            <h2>Christmas Sale closes in</h2>
            <p>Ends Tuesday, 22 December 2026</p>
            </div>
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
          <Image alt="Rev Tab" height={150} src="/design/rev-tab-back.webp" width={100} />
          <div className="rv-tabs-body">
            <h2>Free Rev Tabs left</h2>
            <p>Updates live as spots are claimed</p>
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

function GiftIcon() {
  return (
    <svg aria-hidden height="120" style={{ flex: "none" }} viewBox="0 0 120 120" width="120">
      <ellipse cx="60" cy="112" fill="rgba(0,0,0,.12)" rx="44" ry="6" />
      <rect fill="#D9272E" height="56" rx="6" width="84" x="18" y="52" />
      <rect fill="#B71C22" height="20" rx="5" width="96" x="12" y="38" />
      <rect fill="#F3C46B" height="70" width="14" x="53" y="38" />
      <path d="M60 38C40 34 30 12 44 10 56 9 60 30 60 38ZM60 38C80 34 90 12 76 10 64 9 60 30 60 38Z" fill="#F3C46B" stroke="#C99A3E" strokeWidth="2" />
      <circle cx="60" cy="38" fill="#E5B055" r="7" />
    </svg>
  );
}

type Tile = { label: string; cta: string; href: string; img: string; bg: string; fit: "cover" | "contain"; pos?: string };
const TILES: Tile[] = [
  { label: "Laptops", cta: "Shop laptops", href: "/products?category=laptops", img: "/design/tile-laptops.jpg", bg: "#C9B79F", fit: "cover", pos: "50% 40%" },
  { label: "Tablets", cta: "Shop tablets", href: "/products?category=tablets", img: "/design/tile-tablets.webp", bg: "#0E3B2B", fit: "contain" },
  { label: "Mini PCs", cta: "Shop mini PCs", href: "/products?category=mini-pcs", img: "/design/tile-mini-pcs.jpg", bg: "#2A2D33", fit: "cover", pos: "50% 50%" },
  { label: "All-in-Ones", cta: "Shop all-in-ones", href: "/products?category=all-in-ones", img: "/design/tile-all-in-ones.jpg", bg: "#1B2436", fit: "cover", pos: "50% 45%" },
  { label: "Interactive boards", cta: "Shop boards", href: "/products?category=boards", img: "/design/tile-boards.webp", bg: "#2B2F45", fit: "contain" },
];

function Categories() {
  return (
    <section className="rv-section rv-wrap">
      <h2 className="rv-h2">Shop by category</h2>
      <div className="rv-cats">
        {TILES.map((t) => (
          <Link className="rv-cat" href={t.href} key={t.label} style={{ background: t.bg }}>
            <div className="rv-cat-bg" style={{ background: t.bg }}>
              {t.fit === "cover" ? (
                <Image alt={t.label} fill sizes="(max-width: 900px) 50vw, 640px" src={t.img} style={{ objectFit: "cover", objectPosition: t.pos }} />
              ) : (
                <Image alt={t.label} className="rv-cat-contain" height={300} sizes="260px" src={t.img} width={300} />
              )}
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
  const tab = getProduct("rev-tab") ?? getProduct("tab");
  return (
    <section className="rv-section rv-wrap">
      <div className="rv-sec-head">
        <h2 className="rv-h2">{sale ? "Christmas deals" : "Popular laptops"}</h2>
        <Link className="rv-link" href={sale ? "/sale" : "/products?category=laptops"}>
          {sale ? "See sale terms" : "See all laptops"}
        </Link>
      </div>
      <div className="rv-grid4">
        {shown.map((p) => (
          <StoreCard
            blurb={p.id === "orion" ? "Compact and light, for teachers who move between classrooms." : p.id === "aelia" ? "More screen for administrators and senior staff." : undefined}
            key={p.id}
            product={p}
          />
        ))}
        {sale && (
          <>
            <article className="rv-freetab">
              <Link aria-label="Rev Tab 10″" className="rv-freetab-media" href="/sale">
                <Image alt="Rev Tab" height={300} sizes="260px" src="/design/rev-tab-back.webp" width={200} />
              </Link>
              <div className="rv-freetab-body">
                <h3>Rev Tab 10″</h3>
                <p>Free for the first 10 to register.</p>
                <strong>Free</strong>
                <Link className="rv-btn rv-btn-gold" href="/sale">
                  Claim a spot
                </Link>
              </div>
            </article>
            <Link className="rv-seeall" href="/products?category=laptops">
              <strong>See every Christmas deal</strong>
              <span>Shop the sale →</span>
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

function PhotoBand() {
  return (
    <section className="rv-photoband" style={{ marginTop: 96 }}>
      <div className="rv-photoband-inner rv-band-split">
        <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 18 }}>
          <h2 style={{ fontFamily: "Sora, sans-serif" }}>Built for the way Nigeria works and learns</h2>
          <p>Every Rev comes with local support in Ikeja, Lagos and on WhatsApp.</p>
          <div>
            <a className="rv-btn rv-btn-white" href={whatsappLink("Hi Revrica, I have a question about RevStore.")} rel="noopener noreferrer" target="_blank">
              Talk to us
            </a>
          </div>
        </div>
        <div className="rv-assure">
          <div className="rv-assure-card">
            <Headset aria-hidden size={30} />
            <strong>Local support</strong>
            <p>In Ikeja, Lagos and on WhatsApp.</p>
          </div>
          <div className="rv-assure-card">
            <ShieldCheck aria-hidden size={30} />
            <strong>2 years warranty</strong>
            <p>Ask us about cover for your Rev.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const WALL = [
  { src: "/design/tile-laptops.jpg", bg: "linear-gradient(160deg,#5B1A1E,#2A0708)" },
  { src: "/design/tile-mini-pcs.jpg", bg: "linear-gradient(160deg,#0E3B2B,#082418)" },
  { src: "/design/tile-all-in-ones.jpg", bg: "linear-gradient(160deg,#7A1820,#3A0B0D)" },
  { src: "/design/mini-pc-photo.jpg", bg: "linear-gradient(160deg,#3A2A22,#1C1210)" },
  { src: "/design/tile-laptops.jpg", bg: "linear-gradient(160deg,#4A0E10,#14573F)" },
];

/** "Share your Rev": links to the Revrica Instagram. Hidden until the account link is set in lib/gallery.ts. */
function ShareWall() {
  if (!SOCIAL.instagramUrl) return null;
  return (
    <section className="rv-share">
      <div className="rv-wrap" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div className="rv-sec-head">
          <div>
            <h2 className="rv-h2">Share your Rev</h2>
            <p className="rv-muted" style={{ marginTop: 6, maxWidth: 620, lineHeight: 1.5 }}>
              Post a photo with your Rev and tag {SOCIAL.instagramHandle} for a chance to be featured.
            </p>
          </div>
          <a className="rv-btn rv-btn-outline" href={SOCIAL.instagramUrl} rel="noopener noreferrer" target="_blank">
            Follow on Instagram
          </a>
        </div>
        <div className="rv-wall">
          {WALL.map((w, i) => (
            <a aria-label="Revrica on Instagram" href={SOCIAL.instagramUrl!} key={i} rel="noopener noreferrer" style={{ background: w.bg }} target="_blank">
              <Image alt="" fill sizes="(max-width: 900px) 33vw, 260px" src={w.src} style={{ objectFit: "cover" }} />
            </a>
          ))}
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
      <ShareWall />
    </main>
  );
}
