"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { ProductCard } from "@/components/shop/ProductCard";
import {
  CATEGORIES, PRODUCTS, discountPercent, getCategory, isCategoryId, type CategoryId, type Product,
} from "@/lib/catalog";
import { useSale } from "@/lib/use-sale";
import styles from "./shop.module.css";

type SortKey = "sale" | "price_asc" | "price_desc" | "name";
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "sale", label: "Sale items first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

type Brand = "rev" | "other";
type Availability = "in_stock" | "on_request" | "on_sale";

const brandOf = (p: Product): Brand => (p.name.startsWith("Rev ") ? "rev" : "other");

function matchesQuery(p: Product, q: string): boolean {
  const haystack = [p.name, p.variant, getCategory(p.category).label, ...p.specs.map((s) => s.value)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((term) => haystack.includes(term));
}

function availabilityMatches(p: Product, picked: Set<Availability>): boolean {
  if (picked.size === 0) return true;
  return (
    (picked.has("in_stock") && p.stock === "in_stock") ||
    (picked.has("on_request") && p.stock === "on_request") ||
    (picked.has("on_sale") && discountPercent(p) > 0)
  );
}

function toggle<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

function CheckGroup<T extends string>({
  legend, options, picked, onToggle,
}: {
  legend: string;
  options: { value: T; label: string; count: number }[];
  picked: Set<T>;
  onToggle: (v: T) => void;
}) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.opts}>
        {options.map((o) => (
          <label className={styles.opt} key={o.value}>
            <input checked={picked.has(o.value)} onChange={() => onToggle(o.value)} type="checkbox" />
            {o.label}
            <span className={styles.count}>{o.count}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ShopPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { active: saleActive } = useSale();

  // Category and search live in the URL, so they're shareable and the header search works.
  const rawCategory = searchParams.get("category");
  const category = isCategoryId(rawCategory) ? rawCategory : null;
  const q = (searchParams.get("q") ?? "").trim();

  const [sort, setSort] = useState<SortKey>("sale");
  const [brands, setBrands] = useState<Set<Brand>>(new Set());
  const [availability, setAvailability] = useState<Set<Availability>>(new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);

  function updateUrl(next: { category?: CategoryId | null; q?: string | null }) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const visible = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (category && p.category !== category) return false;
      if (q && !matchesQuery(p, q)) return false;
      if (brands.size > 0 && !brands.has(brandOf(p))) return false;
      return availabilityMatches(p, availability);
    });
    // Unpriced items always sort after priced ones.
    const byPrice = (dir: 1 | -1) => (a: Product, b: Product) =>
      a.price === null ? 1 : b.price === null ? -1 : (a.price - b.price) * dir;
    switch (sort) {
      case "price_asc": return [...list].sort(byPrice(1));
      case "price_desc": return [...list].sort(byPrice(-1));
      case "name": return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default: // Discounted products first, then catalogue order.
        return [...list].sort((a, b) => Number(discountPercent(b) > 0) - Number(discountPercent(a) > 0));
    }
  }, [category, q, brands, availability, sort]);

  const hasFilters = Boolean(category || q || brands.size || availability.size);
  const clearAll = () => {
    setBrands(new Set());
    setAvailability(new Set());
    updateUrl({ category: null, q: null });
  };
  const title = q ? `Results for “${q}”` : category ? getCategory(category).label : "All products";

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.main}>
        <p className={styles.crumbs}>
          <Link href="/">Home</Link> / {category ? <Link href="/products">All products</Link> : "All products"}
          {category && <> / {getCategory(category).label}</>}
        </p>

        {saleActive && (
          <Link className={styles.banner} href="/sale">
            <span>
              <strong className={styles.bannerTitle}>Christmas Sale: 20% off Rev laptops</strong>
              <br />
              <span style={{ color: "#EBD8D5", fontSize: 14 }}>Until 22 December. The first 10 to register get a free Rev Tab.</span>
            </span>
            <span className={styles.bannerBtn}>Register</span>
          </Link>
        )}

        <div className={styles.layout}>
          <button aria-expanded={filtersOpen} className={styles.filtersBtn} onClick={() => setFiltersOpen(!filtersOpen)} type="button">
            {filtersOpen ? "Hide filters" : "Filters"}
          </button>

          <aside aria-label="Filters" className={`${styles.side} ${filtersOpen ? styles.sideOpen : ""}`}>
            <fieldset className={styles.group}>
              <legend className={styles.legend}>Category</legend>
              <div className={styles.opts}>
                {CATEGORIES.map((c) => (
                  <label className={styles.opt} key={c.id}>
                    <input checked={category === c.id} onChange={() => updateUrl({ category: category === c.id ? null : c.id })} type="checkbox" />
                    {c.label}
                    <span className={styles.count}>{PRODUCTS.filter((p) => p.category === c.id).length}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <CheckGroup
              legend="Brand"
              onToggle={(v) => setBrands((s) => toggle(s, v))}
              options={[
                { value: "rev", label: "Rev", count: PRODUCTS.filter((p) => brandOf(p) === "rev").length },
                { value: "other", label: "Other brands", count: PRODUCTS.filter((p) => brandOf(p) === "other").length },
              ]}
              picked={brands}
            />
            <CheckGroup
              legend="Availability"
              onToggle={(v) => setAvailability((s) => toggle(s, v))}
              options={[
                { value: "in_stock", label: "In stock", count: PRODUCTS.filter((p) => p.stock === "in_stock").length },
                { value: "on_request", label: "On request", count: PRODUCTS.filter((p) => p.stock === "on_request").length },
                ...(saleActive ? [{ value: "on_sale" as const, label: "On sale", count: PRODUCTS.filter((p) => discountPercent(p) > 0).length }] : []),
              ]}
              picked={availability}
            />
          </aside>

          <div className={styles.results}>
            <div className={styles.head}>
              <h1 className={styles.h1}>{title}</h1>
              <label className={styles.sort}>
                Sort by
                <select className={styles.select} onChange={(e) => setSort(e.target.value as SortKey)} value={sort}>
                  {SORT_OPTIONS.filter((o) => saleActive || o.value !== "sale").map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {hasFilters && (
              <div className={styles.chips}>
                <span aria-live="polite" style={{ fontSize: 13, color: "#5F5755" }}>
                  {visible.length} product{visible.length === 1 ? "" : "s"}
                </span>
                {category && (
                  <button className={styles.chip} onClick={() => updateUrl({ category: null })} type="button">
                    {getCategory(category).label} ×<span className={styles.srOnly}> Remove category filter</span>
                  </button>
                )}
                {q && (
                  <button className={styles.chip} onClick={() => updateUrl({ q: null })} type="button">
                    Search: “{q}” ×<span className={styles.srOnly}> Clear search</span>
                  </button>
                )}
                <button className={styles.clear} onClick={clearAll} type="button">Clear all</button>
              </div>
            )}

            {visible.length === 0 ? (
              <div className={styles.empty}>
                <h2>No products match these filters</h2>
                <p>Try a different search term, or clear the filters.</p>
                <button className={styles.emptyBtn} onClick={clearAll} type="button">Clear filters</button>
              </div>
            ) : (
              <div className={styles.grid}>
                {visible.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}

// useSearchParams needs a Suspense boundary so the route can still be prerendered.
export default function ProductsPage() {
  return (
    <Suspense fallback={<div className={styles.page} />}>
      <ShopPage />
    </Suspense>
  );
}
