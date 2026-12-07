"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart/cart-context";
import { discountPercent, formatNaira, getProduct, type Product } from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";
import styles from "./home.module.css";

const ORION = getProduct("orion")!;
const AELIA = getProduct("aelia")!;

const WORK_ROWS = [
  { name: "Orion · Mrs Adeyemi", place: "Staff room", status: "Seen today", ok: true },
  { name: "Aelia · Accounts", place: "Front office", status: "Seen today", ok: true },
  { name: "Rev Tab · Primary 5", place: "Outside school", status: "Check on it", ok: false },
];

const CATEGORY_TILES = [
  { label: "Laptops", href: "/products?category=laptops", img: "/devices/catalog/pr5-14r5.webp", dark: false },
  { label: "Tablets", href: "/products?category=tablets", img: "/devices/rev_tablet.png", dark: true },
  { label: "Mini PCs", href: "/products?category=mini-pcs", img: "/devices/catalog/db19c-i5.webp", dark: false },
  { label: "All-in-Ones", href: "/products?category=all-in-ones", img: "/devices/catalog/sh4-2731.webp", dark: false },
];

function Hero({ saleActive }: { saleActive: boolean }) {
  return (
    <section className={styles.hero}>
      <div className={styles.heroText}>
        {saleActive && <span style={{ color: "#F3C46B", fontWeight: 800, fontSize: 15 }}>Rev Christmas Sale</span>}
        <h1 className={`${styles.display} ${styles.heroTitle}`}>
          {saleActive ? "20% off the laptops made for work and school." : "Laptops made for work and school."}
        </h1>
        <p className={styles.p} style={{ fontSize: 17, lineHeight: 1.6, color: "#F1DEDB", maxWidth: 480 }}>
          Rev Orion 12″ from <strong style={{ color: "#fff" }}>{formatNaira(ORION.price!)}</strong> and Rev Aelia 14″ from{" "}
          <strong style={{ color: "#fff" }}>{formatNaira(AELIA.price!)}</strong>, with Office included.
        </p>
        <div className={styles.btnRow}>
          <Link className={styles.btnBuy} href="/products/orion">
            {saleActive ? "Shop the sale" : "Shop laptops"}
          </Link>
          {saleActive && (
            <Link className={styles.btnGoldOutline} href="/sale">
              Register for a free Rev Tab
            </Link>
          )}
        </div>
        {saleActive && <p className={styles.p} style={{ fontSize: 13, color: "#D9BDB9" }}>Sale ends 22 December 2026</p>}
      </div>
      <div className={styles.heroMedia}>
        <Image
          alt="Rev Orion laptop running Windows 11"
          height={480}
          priority
          src="/devices/rev_orion_laptop.png"
          style={{ width: "100%", maxWidth: 640, height: "auto" }}
          width={640}
        />
        {saleActive && (
          <div className={styles.heroBadge}>
            <span style={{ fontSize: 32, fontWeight: 800 }}>20%</span>
            <span style={{ fontSize: 15, fontWeight: 700 }}>off</span>
          </div>
        )}
      </div>
    </section>
  );
}

function CountdownBand() {
  const { ready, left } = useSale();
  const digits = (n: number) => (ready ? String(n).padStart(2, "0") : "--");
  const boxes: [string, string][] = [
    [digits(left.days), "days"],
    [digits(left.hours), "hours"],
    [digits(left.mins), "minutes"],
  ];
  return (
    <section aria-label="Sale countdown" className={styles.countdown}>
      <div>
        <h2 className={styles.display} style={{ fontSize: 24 }}>Christmas Sale closes in</h2>
        <p className={styles.p} style={{ fontSize: 14, color: "#4A3A2C", marginTop: 4 }}>Ends Tuesday, 22 December 2026</p>
      </div>
      <div className={styles.cdBoxes} role="timer">
        {boxes.map(([n, label]) => (
          <div className={styles.cdBox} key={label}>
            <strong className={styles.cdNum}>{n}</strong>
            <span className={styles.cdLabel}>{label}</span>
          </div>
        ))}
      </div>
      <Link className={styles.btnBuy} href="/sale" style={{ padding: "16px 28px" }}>
        Register now
      </Link>
    </section>
  );
}

function Trust() {
  const cells = [
    ["Office included", "On Rev laptops"],
    ["Device tracking with MDM", "Know where your devices are"],
    ["Local support", "Ikeja, Lagos and on WhatsApp"],
    ["Bulk orders", "Quotes for schools and teams"],
  ];
  return (
    <section className={styles.trust}>
      {cells.map(([title, sub]) => (
        <div className={styles.trustCell} key={title}>
          <strong style={{ fontSize: 14 }}>{title}</strong>
          <p className={styles.p} style={{ fontSize: 13, color: "#5F5755", marginTop: 4 }}>{sub}</p>
        </div>
      ))}
    </section>
  );
}

function DealCard({ product, specs, photoNote }: { product: Product; specs: string; photoNote?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const off = discountPercent(product);
  const saving = product.compareAtPrice ? product.compareAtPrice - product.price! : 0;
  return (
    <article className={styles.deal}>
      <Link aria-label={`View ${product.name}`} className={styles.dealMedia} href={`/products/${product.id}`}>
        <Image
          alt={product.name}
          height={300}
          src={product.image!}
          style={{ maxWidth: "88%", maxHeight: "90%", width: "auto", height: "auto" }}
          width={420}
        />
        {off > 0 && <span className={styles.dealPill}>−{off}%</span>}
        {photoNote && <span style={{ position: "absolute", bottom: 12, right: 12, fontSize: 11, color: "#5F5755" }}>[Aelia photo needed]</span>}
      </Link>
      <div className={styles.dealBody}>
        <h3 className={styles.display} style={{ fontSize: 24 }}>{product.name}</h3>
        <p className={styles.p} style={{ fontSize: 14, color: "#5F5755" }}>{specs}</p>
        <div className={styles.priceRow}>
          <strong className={styles.price}>{formatNaira(product.price!)}</strong>
          {product.compareAtPrice && <s className={styles.was}>{formatNaira(product.compareAtPrice)}</s>}
          {saving > 0 && <span className={styles.save}>Save {formatNaira(saving)}</span>}
        </div>
        <div className={styles.dealActions}>
          <button
            className={styles.btnBuy}
            onClick={() => {
              add(product.id, 1);
              setAdded(true);
              setTimeout(() => setAdded(false), 1800);
            }}
            style={{ padding: 15 }}
            type="button"
          >
            {added ? "Added to cart" : "Add to cart"}
          </button>
          <Link className={styles.btnOutline} href={`/products/${product.id}`}>
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

function Deals({ saleActive }: { saleActive: boolean }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={`${styles.display} ${styles.h2}`}>{saleActive ? "Christmas deals" : "Rev laptops"}</h2>
        {saleActive && <Link className={styles.link} href="/sale">See sale terms</Link>}
      </div>
      <div className={styles.deals}>
        <DealCard product={ORION} specs="Celeron N4020 · 4GB · 128GB · Windows 11 · 0.98 kg" />
        <DealCard product={AELIA} specs="Celeron N4020 · 4GB · 128GB · Windows 11 · 1.3 kg" />
      </div>
    </section>
  );
}

function FreeTabBand() {
  return (
    <section className={styles.tabBand}>
      <Image alt="Back of the Rev Tab" height={300} src="/devices/rev_tablet.png" style={{ objectFit: "contain" }} width={200} />
      <div className={styles.tabText}>
        <h2 className={styles.display} style={{ fontSize: 38, lineHeight: 1.15 }}>
          First {FREE_TAB_SPOTS} to register get a <span style={{ color: "#F3C46B" }}>free Rev Tab 10″</span>
        </h2>
        <p className={styles.p} style={{ color: "#D8D0CD", lineHeight: 1.6 }}>
          Android 13, 10.1″ IPS display and up to 10 hours of battery. Register once; we confirm winners by phone or email.
        </p>
        <div aria-label={`${FREE_TAB_SPOTS} free tablets in total`} className={styles.spots} role="img">
          {Array.from({ length: FREE_TAB_SPOTS }, (_, i) => <span className={styles.spot} key={i} />)}
        </div>
        <Link className={styles.btnGold} href="/sale">Claim a spot</Link>
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className={styles.section}>
      <h2 className={`${styles.display} ${styles.h2}`}>Shop by category</h2>
      <div className={styles.cats}>
        {CATEGORY_TILES.map((c) => (
          <Link className={`${styles.cat} ${c.dark ? styles.catDark : ""}`} href={c.href} key={c.label}>
            <strong className={styles.display} style={{ fontSize: 19 }}>{c.label}</strong>
            <div className={styles.catImg}>
              <Image alt="" fill sizes="260px" src={c.img} style={{ objectFit: "contain" }} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className={styles.work}>
      <div className={styles.workText}>
        <h2 className={styles.display} style={{ fontSize: 32, lineHeight: "40px" }}>Open it and get to work</h2>
        <p className={styles.p} style={{ lineHeight: "28px", color: "#3F3835" }}>
          Rev laptops come with Office for your documents, lesson notes, spreadsheets and presentations.
        </p>
        <h2 className={styles.display} style={{ fontSize: 32, lineHeight: "40px", marginTop: 18 }}>And know where it is</h2>
        <p className={styles.p} style={{ lineHeight: "28px", color: "#3F3835" }}>
          With MDM tracking, a school, a business or a parent can keep track of the devices they are responsible for.
        </p>
        <Link className={styles.link} href="/products/orion" style={{ alignSelf: "flex-start", padding: "10px 0" }}>
          How tracking works →
        </Link>
      </div>
      <div className={styles.workPanel}>
        <div className={styles.devices}>
          <div className={styles.devRow} style={{ justifyContent: "space-between", borderBottomColor: "#E7E2DF" }}>
            <strong>Devices</strong>
            <span style={{ color: "#5F5755" }}>Illustration</span>
          </div>
          {WORK_ROWS.map((r) => (
            <div className={styles.devRow} key={r.name}>
              <span style={{ flex: 1 }}>
                <strong style={{ fontWeight: 600 }}>{r.name}</strong>
                <br />
                <span style={{ color: "#5F5755", fontSize: 13 }}>{r.place}</span>
              </span>
              <span style={{ color: r.ok ? "#146C43" : "#B34200", fontWeight: 600 }}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bulk() {
  return (
    <section className={styles.bulk}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h2 className={styles.display} style={{ fontSize: 30 }}>Buying for a school or a team?</h2>
        <p className={styles.p} style={{ color: "#5F5755" }}>Tell us the quantity and we will send you a quote.</p>
      </div>
      <a className={styles.btnDark} href={whatsappLink("Hi Revrica, I'd like a quote for a bulk order.")}>
        Request a bulk quote
      </a>
    </section>
  );
}

export function HomeSections() {
  const { active } = useSale();
  return (
    <main className={styles.main}>
      <Hero saleActive={active} />
      {active && <CountdownBand />}
      <Trust />
      <Deals saleActive={active} />
      {active && <FreeTabBand />}
      <Categories />
      <Work />
      <Bulk />
    </main>
  );
}
