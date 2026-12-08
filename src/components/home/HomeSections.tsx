"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Ornament, Snow } from "@/components/Festive";
import { GalleryStrip } from "@/components/home/GalleryStrip";
import { DealCard, FreeTabCard } from "@/components/home/DealCard";
import { RevlockMini, Revlock, Support360 } from "@/components/home/SupportSections";
import { formatNaira, getProduct } from "@/lib/catalog";
import { SOCIAL } from "@/lib/gallery";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";

/** How long each hero slide stays before it moves on by itself. */
const SLIDE_MS = 7000;

const ORION = getProduct("orion")!;
const AELIA = getProduct("aelia")!;

type Slide = {
  bg: string;
  eyebrow: string;
  title: string;
  body: ReactNode;
  cta: { label: string; href: string };
  /** Black slide: crimson eyebrow text instead of gold. */
  dark?: boolean;
  cls?: string;
  media: ReactNode;
  ornament?: [string, string];
};

/**
 * Effects layer behind a device: a slow turning ring, a few orbiting lights and floating spec chips.
 * It follows the pointer a little (--px and --py are set on the hero) and is hidden for reduced motion in CSS.
 * `at` is where the device's centre sits, so the ring stays centred on it.
 */
function Fx({ at, chips }: { at: { right: string; top: string }; chips?: string[] }) {
  return (
    <div aria-hidden className="rv-fx" style={at}>
      <div className="rv-fx-ring" />
      <div className="rv-fx-orbit">
        <i />
        <i />
        <i />
      </div>
      {chips?.map((c, n) => (
        <span className={`rv-fx-chip rv-fx-chip-${n}`} key={c}>
          {c}
        </span>
      ))}
    </div>
  );
}

const laptopImg = (
  <>
    <Fx at={{ right: "calc(11% + 250px - 270px)", top: "calc(46% - 270px)" }} chips={["Windows 11", "11.6″ HD"]} />
    <Image alt="Rev Orion laptop" className="rv-dev" height={400} priority sizes="500px" src="/design/hero-orion.webp" style={{ right: "11%", top: "46%", marginTop: -195, width: 500 }} width={500} />
  </>
);
const tabImg = (
  <>
    <Fx at={{ right: "calc(17% + 120px - 270px)", top: "calc(46% - 270px)" }} chips={["10″ Android", "Full-day battery"]} />
    <Image alt="Back of the Rev Tab" className="rv-dev rv-dev-tab" height={340} priority sizes="300px" src="/design/rev-tab-back.webp" style={{ right: "17%", top: "46%", marginTop: -170, height: 340, width: "auto" }} width={232} />
  </>
);
const tabOnBlack = (
  <>
    <div aria-hidden className="rv-slide-redglow" />
    <Fx at={{ right: "calc(22% + 120px - 270px)", top: "calc(50% - 270px)" }} chips={["10″ Android", "Full-day battery"]} />
    <Image alt="Back of the Rev Tab" className="rv-dev rv-dev-tab" height={360} sizes="300px" src="/design/rev-tab-back.webp" style={{ right: "22%", top: "50%", marginTop: -180, height: 360, width: "auto" }} width={245} />
  </>
);
/* Bulk slide: the mini PC stands in front on the left and the laptop on the right, with a gap, so neither hides the other. */
const bulkImg = (
  <>
    <Fx at={{ right: "calc(5% + 235px - 270px)", top: "calc(48% - 270px)" }} chips={["Laptops", "Tablets", "Mini PCs", "Boards"]} />
    <Image alt="Rev Nova laptop" className="rv-dev" height={360} sizes="470px" src="/design/rev-nova.webp" style={{ right: "5%", top: "48%", marginTop: -180, width: 470, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.38))" }} width={470} />
    <Image alt="Rev mini PC" className="rv-slide-extra rv-dev rv-dev-b" height={160} sizes="210px" src="/design/mini-pc-cutout.webp" style={{ left: "3%", bottom: 92, width: 210, zIndex: 2, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))" }} width={210} />
  </>
);

function slides(sale: boolean): Slide[] {
  const bulk: Slide = {
    bg: "#7A1820",
    eyebrow: sale ? "Gifting a school or a team?" : "Buying for a school or a team?",
    title: "Order in bulk and get a quote",
    body: "Tell us the quantity and we will send you a quote for laptops, tablets, mini PCs and boards.",
    cta: { label: "Request a bulk quote", href: "/apply/school" },
    media: bulkImg,
    cls: "rv-slide-bulk",
  };
  if (sale) {
    return [
      {
        bg: "#7A1820",
        eyebrow: "Rev Christmas Sale",
        title: "20% off Rev laptops for work and school",
        body: (
          <>
            Rev Orion 12″ from <strong>{formatNaira(ORION.price!)}</strong>, Rev Aelia 14″ from <strong>{formatNaira(AELIA.price!)}</strong>.
          </>
        ),
        cta: { label: "Shop the sale", href: "/products?category=laptops" },
        media: laptopImg,
        ornament: ["20%", "off"],
      },
      {
        bg: "#0E3B2B",
        eyebrow: "First 10 to register",
        title: "Get a free Rev Tab 10″",
        body: "A 10″ Android tablet, free for the first ten people to register for the sale.",
        cta: { label: "Claim a spot", href: "/sale" },
        media: tabImg,
        ornament: ["Free", "Rev Tab"],
      },
      bulk,
    ];
  }
  return [
    {
      bg: "#7A1820",
      eyebrow: "Rev laptops",
      title: "Laptops made for work and school",
      body: (
        <>
          Rev Orion 12″ at <strong>{formatNaira(ORION.price!)}</strong> and Rev Aelia 14″ at <strong>{formatNaira(AELIA.price!)}</strong>, with Windows 11.
        </>
      ),
      cta: { label: "Shop laptops", href: "/products?category=laptops" },
      media: laptopImg,
    },
    {
      bg: "#0A0A0B",
      dark: true,
      eyebrow: "Rev Tab",
      title: "A tablet for lessons and homework",
      body: "10″ Android tablets with a full day of battery.",
      cta: { label: "Shop tablets", href: "/products?category=tablets" },
      media: tabOnBlack,
    },
    bulk,
    {
      bg: "#0A0A0B",
      dark: true,
      eyebrow: "Revlock MDM",
      title: "Know where your Rev is.",
      body: "Track, lock and manage your devices. Our team in Ikeja is a call or a WhatsApp away.",
      cta: { label: "See how Revlock works", href: "#revlock" },
      media: <RevlockMini />,
    },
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
  // Moves on by itself after SLIDE_MS. Hovering, focusing or touching the hero pauses it; the bar in the
  // active dot shows how long is left. Restarting on every change keeps the bar and the timer in step.
  useEffect(() => {
    if (paused || reduced) return;
    const id = setTimeout(() => setI((c) => (c + 1) % list.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [i, paused, reduced, list.length]);

  // Devices and glows drift a little with the pointer (desktop only).
  const heroRef = useRef<HTMLElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    el.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };

  return (
    <section
      aria-label="Offers"
      aria-roledescription="carousel"
      className={`rv-hero${paused ? " is-paused" : ""}`}
      onMouseMove={onMove}
      ref={heroRef}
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
          className={`rv-slide${n === i ? " is-active" : ""}${s.cls ? ` ${s.cls}` : ""}`}
          key={s.title}
          style={{ background: s.bg, pointerEvents: n === i ? "auto" : "none" }}
        >
          <div className="rv-slide-glow" />
          <div className="rv-slide-inner">
            <div className="rv-slide-text">
              <span className={`rv-slide-eyebrow${s.dark ? " is-dark" : ""}`}>{s.eyebrow}</span>
              {n === 0 ? <h1>{s.title}</h1> : <h2 style={{ fontSize: 56, lineHeight: 1.1, fontWeight: 800 }} className="rv-slide-h2">{s.title}</h2>}
              <p>{s.body}</p>
              <Link className="rv-btn rv-btn-white" href={s.cta.href} tabIndex={n === i ? 0 : -1} style={{ padding: "18px 34px", fontSize: 16 }}>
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
          <button aria-current={n === i} aria-label={`Show offer ${n + 1}`} key={s.title} onClick={() => go(n)} type="button">
            {n === i && !paused && !reduced && <i key={`${i}-${paused}`} style={{ animationDuration: `${SLIDE_MS}ms` }} />}
          </button>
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
            <Link className="rv-btn rv-btn-white" href="/sale">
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

/** Christmas deals (three cards) or Popular laptops (four cards). Same photo-card row, same hover. */
function Deals({ sale }: { sale: boolean }) {
  const laptops = ["orion", "aelia", "pr5-14r5", "dn21c-140p3-cs-n02"].map((id) => getProduct(id)).filter((p) => !!p);
  const shown = sale ? laptops.slice(0, 2) : laptops;
  return (
    <section className="rv-section rv-wrap">
      <div className="rv-sec-head">
        <h2 className="rv-h2">{sale ? "Christmas deals" : "Popular laptops"}</h2>
        <Link className="rv-link" href={sale ? "/sale" : "/products?category=laptops"}>
          {sale ? "See sale terms" : "See all laptops"}
        </Link>
      </div>
      <div className="rv-dgrid">
        {shown.map((p) => (
          <DealCard
            blurb={p!.id === "orion" ? "Compact and light, for teachers who move between classrooms." : p!.id === "aelia" ? "More screen for administrators and senior staff." : undefined}
            key={p!.id}
            product={p!}
          />
        ))}
        {sale && <FreeTabCard />}
      </div>
    </section>
  );
}

const WALL = [
  { src: "/design/tile-laptops.jpg", bg: "linear-gradient(160deg,#9E2430,#5E1118)" },
  { src: "/design/tile-mini-pcs.jpg", bg: "linear-gradient(160deg,#0E3B2B,#082418)" },
  { src: "/design/tile-all-in-ones.jpg", bg: "linear-gradient(160deg,#7A1820,#430C11)" },
  { src: "/design/mini-pc-photo.jpg", bg: "linear-gradient(160deg,#2A2A2E,#0A0A0B)" },
  { src: "/design/tile-laptops.jpg", bg: "linear-gradient(160deg,#7A1820,#14573F)" },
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
      <Support360 />
      <Revlock />
      <GalleryStrip />
      <ShareWall />
    </main>
  );
}
