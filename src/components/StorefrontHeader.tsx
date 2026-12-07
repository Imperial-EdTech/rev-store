"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { RevricaLogo, StoreLogo } from "@/components/brand";
import styles from "@/components/StorefrontHeader.module.css";
import { useSale } from "@/lib/use-sale";
import { useCart } from "@/lib/cart/cart-context";
import { CATEGORIES } from "@/lib/catalog";

const PRIMARY_NAV: { label: string; href: string; match: (path: string) => boolean }[] = [
  { label: "Home", href: "/", match: (p) => p === "/" },
  { label: "All devices", href: "/products", match: (p) => p.startsWith("/products") },
];

/** Category links derive from the catalogue. */
const CATEGORY_NAV: [string, string][] = CATEGORIES.map((c) => [c.label, `/products?category=${c.id}`]);

// ─── Mobile slide-out menu ────────────────────────────────────
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { count, hydrated } = useCart();
  const navLinks: [string, string][] = [
    ...PRIMARY_NAV.map((n): [string, string] => [n.label, n.href]),
    ...CATEGORY_NAV,
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-y-0 left-0 z-[200] flex w-[80vw] max-w-xs flex-col bg-white shadow-2xl"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-black/8 px-5 py-4">
              <RevricaLogo variant="light" />
              <button
                aria-label="Close menu"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-black/60"
                type="button"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
              {navLinks.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-[14px] font-semibold text-[#1a1a1a] transition hover:bg-orange-50"
                >
                  <ArrowRight size={14} className="text-[#f2760f]" />
                  {label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-col gap-3 px-4 pb-6">
              <Link
                href="/cart"
                onClick={onClose}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5a1016] text-[13px] font-bold text-white"
              >
                <ShoppingCart size={15} />
                {hydrated && count > 0 ? `View cart (${count})` : "View cart"}
              </Link>
              <Link
                href="/early-access"
                onClick={onClose}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-black/12 text-[13px] font-semibold text-[#374151]"
              >
                Join Waitlist
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Header ───────────────────────────────────────────────────
/**
 * Shared storefront header: sale strip, logo, wide search, Cart, then the
 * maroon category bar. The sale strip and the sale link disappear on their
 * own when the sale ends. The props are kept so existing pages still compile.
 */
export function StorefrontHeader(_props: { showInfoBar?: boolean; showCategoryNav?: boolean } = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { count, hydrated } = useCart();
  const { active: saleActive } = useSale();

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const showCount = hydrated && count > 0;
  const cartLabel = showCount ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart";

  return (
    <header className={styles.sticky}>
      <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {saleActive && (
        <div className={styles.strip}>
          <span className={styles.stripHideSm}>Rev Christmas Sale: 20% off Rev Orion and Rev Aelia</span>
          <span className={styles.stripGold}>First 10 to register get a free Rev Tab</span>
          <Link className={`${styles.stripLink} ${styles.stripHideSm}`} href="/sale">
            Register now
          </Link>
        </div>
      )}

      <div className={styles.bar}>
        <div className={styles.barInner}>
          <button aria-label="Open menu" className={styles.menuBtn} onClick={() => setMobileMenuOpen(true)} type="button">
            <Menu aria-hidden size={22} />
          </button>
          <div className={styles.logoWide}>
            <StoreLogo />
          </div>
          <div className={styles.logoCompact}>
            <StoreLogo compact />
          </div>

          <form className={styles.search} onSubmit={onSearch} role="search">
            <input
              aria-label="Search products"
              className={styles.searchInput}
              name="q"
              placeholder="Search laptops, tablets, mini PCs"
              type="search"
            />
            <button className={styles.searchBtn} type="submit">
              Search
            </button>
          </form>

          <Link aria-label={cartLabel} className={styles.cart} href="/cart">
            <ShoppingCart aria-hidden className={styles.cartIcon} size={20} />
            <span className={styles.cartLabel}>Cart</span>
            {showCount && <span className={styles.cartCount}>{count > 9 ? "9+" : count}</span>}
          </Link>
        </div>
      </div>

      <nav aria-label="Store" className={styles.nav}>
        <div className={styles.navInner}>
          <Link aria-current={pathname === "/products" ? "page" : undefined} className={styles.navLink} href="/products">
            All devices
          </Link>
          {CATEGORY_NAV.map(([label, href]) => (
            <Link key={label} className={styles.navLink} href={href}>
              {label}
            </Link>
          ))}
          <Link className={styles.navLink} href="/apply/school">
            Schools and business
          </Link>
          {saleActive && (
            <Link className={`${styles.navLink} ${styles.navSale}`} href="/sale">
              Christmas Sale · 20% off
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
