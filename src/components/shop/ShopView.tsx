"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { StoreCard } from "@/components/shop/StoreCard";
import {
  CATEGORIES, FILTER_GROUPS, PRODUCTS, discountPercent, getCategory, isCategoryId, type Product,
} from "@/lib/catalog";
import { useSale } from "@/lib/use-sale";

const sizeKey = (v: string) => parseFloat(v) * (/TB/i.test(v) ? 1000 : 1);

type SortKey = "recommended" | "price_asc" | "price_desc" | "name";

const COPY: Record<string, { intro: string; about: string; faqs: [string, string][] }> = {
  laptops: {
    intro: "Portable performance for classrooms, campuses and mobile teams.",
    about: "Every model ships with a charger. Pick a smaller screen for carrying between classrooms, or a larger one for office work. Every model can be ordered in bulk for schools, agencies and businesses.",
    faqs: [
      ["Which Rev laptop is best for teachers?", "The Rev Orion 12″ is compact and light, made for teachers who move between classrooms or schools. The Rev Aelia 14″ gives more screen for administrators and senior staff."],
      ["Do Rev laptops come with Windows?", "Yes. The Orion and Aelia come with Windows 11 Home, and the other models with Windows 11 Pro."],
      ["Can a school order in bulk?", "Yes. Every device is available for bulk and institutional orders. Send us the quantity and we will reply with a quote."],
      ["What comes in the box?", "Every laptop comes with a charger. The Rev Portia also includes a mouse and mouse pad."],
      ["Is there local support?", "Yes, in Ikeja, Lagos and on WhatsApp."],
    ],
  },
};
COPY.boards = {
  intro: "Large touch displays for classrooms, meeting rooms and training spaces.",
  about: "Every board comes with a pen and wall-mounting brackets. Choose the size that fits your room, and order one or a board for every classroom.",
  faqs: [
    ["Which sizes are available?", "The Rev TE-1100 PRO comes in 65″, 75″ and 86″."],
    ["What comes in the box?", "Power cord, HDMI cable, USB cable, remote controller, NFC card, writing pen and wall-mounting brackets."],
    ["Can a school order in bulk?", "Yes. Send us the quantity and we will reply with a quote."],
    ["Is there local support?", "Yes, in Ikeja, Lagos and on WhatsApp."],
  ],
};
const GENERIC_FAQS: [string, string][] = [
  ["Can a school order in bulk?", "Yes. Every device is available for bulk and institutional orders. Send us the quantity and we will reply with a quote."],
  ["Is there local support?", "Yes, in Ikeja, Lagos and on WhatsApp."],
];

function Faq({ q, a, open }: { q: string; a: string; open?: boolean }) {
  return (
    <details open={open} style={{ borderTop: "1px solid var(--line)", padding: "20px 0" }}>
      <summary className="rv-faq-q" style={{ fontWeight: 800, fontSize: 17, cursor: "pointer" }}>{q}</summary>
      <p className="rv-muted" style={{ marginTop: 12, lineHeight: 1.65, maxWidth: 760 }}>{a}</p>
    </details>
  );
}

function toggle(set: Set<string>, v: string) {
  const next = new Set(set);
  if (next.has(v)) next.delete(v);
  else next.add(v);
  return next;
}

/** Shop page: banner, category pills, filters, grid, intro and FAQ. Category and search live in the URL. */
export function ShopView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { active: saleActive } = useSale();
  const rawCategory = params.get("category");
  const category = isCategoryId(rawCategory) ? rawCategory : null;
  const q = (params.get("q") ?? "").trim().toLowerCase();

  const [sort, setSort] = useState<SortKey>("recommended");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [picked, setPicked] = useState<Record<string, Set<string>>>({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const inCategory = useMemo(() => PRODUCTS.filter((p) => !category || p.category === category), [category]);

  const facets = useMemo(
    () =>
      FILTER_GROUPS.map((g) => {
        const values = Array.from(new Set(inCategory.map(g.pick).filter((v): v is string => Boolean(v)))).sort((a, b) => sizeKey(a) - sizeKey(b) || a.localeCompare(b));
        return { ...g, values };
      }).filter((g) => g.values.length > 1),
    [inCategory],
  );

  const visible = useMemo(() => {
    const lo = Number(min) || 0;
    const hi = Number(max) || Infinity;
    const list = inCategory.filter((p) => {
      if (q) {
        const hay = [p.name, p.variant, ...p.specs.map((s) => s.value)].filter(Boolean).join(" ").toLowerCase();
        if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
      }
      if (p.price !== null && (p.price < lo || p.price > hi)) return false;
      if (p.price === null && (lo > 0 || hi < Infinity)) return false;
      return facets.every((g) => {
        const sel = picked[g.id];
        return !sel || sel.size === 0 || sel.has(g.pick(p) ?? "");
      });
    });
    const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => (a.price === null ? 1 : b.price === null ? -1 : (a.price - b.price) * dir);
    if (sort === "price_asc") return [...list].sort(byPrice(1));
    if (sort === "price_desc") return [...list].sort(byPrice(-1));
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return [...list].sort((a, b) => Number(discountPercent(b) > 0) - Number(discountPercent(a) > 0));
  }, [inCategory, q, min, max, picked, sort, facets]);

  const setCategory = (id: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (id) next.set("category", id);
    else next.delete("category");
    setPicked({});
    router.replace(next.toString() ? `${pathname}?${next}` : pathname, { scroll: false });
  };
  const clearAll = () => {
    setPicked({});
    setMin("");
    setMax("");
    if (q) router.replace(category ? `${pathname}?category=${category}` : pathname, { scroll: false });
  };

  const title = q ? `Results for “${params.get("q")}”` : category ? getCategory(category).label : "All devices";
  const copy = category ? COPY[category] : undefined;
  const onSaleCount = PRODUCTS.filter((p) => p.category === (category ?? p.category) && discountPercent(p) > 0).length;

  return (
    <>
      <section className="rv-pagehero">
        <div className="rv-wrap" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 640 }}>
            <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: "#E8D5D2" }}>
              <Link href="/">Home</Link> / {category ? <><Link href="/products">All devices</Link> / {title}</> : title}
            </nav>
            <h1>{title}</h1>
            <p>
              {copy?.intro ?? "Rev laptops and tablets, plus mini PCs and all-in-ones for schools, offices and homes."}{" "}
              {visible.length} model{visible.length === 1 ? "" : "s"}
              {category === "laptops" ? ", from everyday teaching laptops to a 1 TB flagship." : "."}
            </p>
            {saleActive && onSaleCount > 0 && (
              <Link href="/sale" style={{ alignSelf: "flex-start", background: "var(--gold)", color: "var(--deep)", fontWeight: 800, fontSize: 14, padding: "9px 18px", borderRadius: 999 }}>
                Christmas Sale: 20% off Orion and Aelia
              </Link>
            )}
          </div>
          {category && (category === "laptops" || inCategory[0]?.image) && (
            <Image alt="" className="rv-desk-only" height={240} src={category === "laptops" ? "/design/rev-nova.webp" : inCategory[0].image!} style={{ height: 240, width: "auto", filter: "drop-shadow(0 18px 22px rgba(0,0,0,.38))" }} width={320} />
          )}
        </div>
      </section>

      <main className="rv-main rv-wrap" style={{ paddingTop: 36, paddingBottom: 72, gap: 36 }}>
        <div className="rv-filters" role="group" aria-label="Category">
          <button aria-pressed={!category} className="rv-pillbtn" onClick={() => setCategory(null)} type="button">All devices</button>
          {CATEGORIES.map((c) => (
            <button aria-pressed={category === c.id} className="rv-pillbtn" key={c.id} onClick={() => setCategory(c.id)} type="button">{c.label}</button>
          ))}
        </div>

        <div className="rv-shop">
          <button aria-expanded={filtersOpen} className="rv-pillbtn rv-phone-only" onClick={() => setFiltersOpen(!filtersOpen)} type="button">
            {filtersOpen ? "Hide filters" : "Filters"}
          </button>
          <aside aria-label="Filters" className={`rv-side${filtersOpen ? " rv-side-open" : ""}`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 16 }}>
              <strong style={{ fontSize: 18 }}>Filters</strong>
              <button className="rv-link" onClick={clearAll} style={{ background: "none", border: 0, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }} type="button">Clear all</button>
            </div>
            <fieldset className="rv-fgroup">
              <legend>Price</legend>
              <div style={{ display: "flex", gap: 8 }}>
                <input aria-label="Minimum price" className="rv-input" inputMode="numeric" onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="₦ Min" value={min} />
                <input aria-label="Maximum price" className="rv-input" inputMode="numeric" onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="₦ Max" value={max} />
              </div>
            </fieldset>
            {facets.map((g) => (
              <fieldset className="rv-fgroup" key={g.id}>
                <legend>{g.label}</legend>
                {g.values.map((v) => (
                  <label key={v}>
                    <input checked={picked[g.id]?.has(v) ?? false} onChange={() => setPicked((s) => ({ ...s, [g.id]: toggle(s[g.id] ?? new Set(), v) }))} type="checkbox" />
                    {v}
                  </label>
                ))}
              </fieldset>
            ))}
          </aside>

          <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span aria-live="polite" className="rv-muted" style={{ fontSize: 14 }}>{visible.length} result{visible.length === 1 ? "" : "s"}</span>
              <label className="rv-muted" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}>
                Sort by
                <select className="rv-select" onChange={(e) => setSort(e.target.value as SortKey)} value={sort}>
                  <option value="recommended">Recommended</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </label>
            </div>
            {visible.length === 0 ? (
              <div className="rv-youtube" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                <h2 style={{ fontSize: 24 }}>No products match these filters</h2>
                <p className="rv-muted">Try a different search term, or clear the filters.</p>
                <button className="rv-btn" onClick={clearAll} type="button">Clear filters</button>
              </div>
            ) : (
              <div className="rv-grid3">
                {visible.map((p) => <StoreCard key={p.id} product={p} showChips photoHeight={270} />)}
              </div>
            )}
          </div>
        </div>

        <section className="rv-about">
          <div>
            <h2 style={{ fontSize: 32, lineHeight: 1.2 }}>{category ? `Choosing a Rev ${getCategory(category).singular.toLowerCase()}` : "Buying from Revrica Store"}</h2>
            <p className="rv-muted" style={{ lineHeight: 1.7, marginTop: 12 }}>
              {copy?.about ?? "Every device can be ordered in bulk for schools, agencies and businesses, with local support in Ikeja, Lagos and on WhatsApp."}
            </p>
          </div>
          <div>
            <h2 style={{ fontSize: 24, marginBottom: 8 }}>Questions</h2>
            {(copy?.faqs ?? GENERIC_FAQS).map(([fq, fa], i) => <Faq a={fa} key={fq} open={i === 0} q={fq} />)}
            <div style={{ borderTop: "1px solid var(--line)" }} />
          </div>
        </section>
      </main>
    </>
  );
}
