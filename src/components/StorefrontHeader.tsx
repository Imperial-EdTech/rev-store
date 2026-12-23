"use client";

import { Menu, Search, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Lights, SantaCap } from "@/components/Festive";
import { TopStrip } from "@/components/landing/TopStrip";
import { StoreLogo } from "@/components/StoreLogo";
import { ThemeToggle } from "@/components/theme";
import { useCart } from "@/lib/cart/cart-context";
import { CATEGORIES } from "@/lib/catalog";
import { NEW_LANDING } from "@/lib/landing";
import { useSale } from "@/lib/use-sale";

const NAV: { label: string; href: string; category?: string }[] = [
  { label: "All devices", href: "/products" },
  ...CATEGORIES.map((c) => ({ label: c.label, href: `/products?category=${c.id}`, category: c.id })),
  { label: "Gallery", href: "/gallery" },
];

function Nav({ onNavigate, className, extra }: { onNavigate?: () => void; className?: string; extra?: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const category = useSearchParams()?.get("category");
  return (
    <nav aria-label="Store" className={className}>
      {NAV.map((n) => {
        const current =
          n.href === "/gallery" ? pathname === "/gallery" : n.category ? pathname === "/products" && category === n.category : pathname === "/products" && !category;
        return (
          <Link aria-current={current ? "page" : undefined} href={n.href} key={n.label} onClick={onNavigate}>
            {n.label}
          </Link>
        );
      })}
      {extra}
    </nav>
  );
}

function MobileMenu({ open, onClose, saleActive }: { open: boolean; onClose: () => void; saleActive: boolean }) {
  const { count, hydrated } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!open || !mounted) return null;
  // Rendered on the body: inside the sticky header the fixed drawer was cut off at the header's height.
  return createPortal(
    <>
      <div className="rv-scrim" onClick={onClose} />
      <aside aria-label="Menu" className="rv-drawer">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "1px solid var(--line)" }}>
          <StoreLogo compact />
          <button aria-label="Close menu" className="rv-iconbtn" onClick={onClose} type="button">
            <X aria-hidden size={22} />
          </button>
        </div>
        <Suspense fallback={null}>
          <Nav onNavigate={onClose} />
        </Suspense>
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {saleActive && (
            <Link className="rv-btn rv-btn-gold" href="/sale" onClick={onClose}>
              Christmas Sale
            </Link>
          )}
          <Link className="rv-btn" href="/cart" onClick={onClose}>
            {hydrated && count > 0 ? `View cart (${count})` : "View cart"}
          </Link>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 700 }}>
            <span>Dark mode</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>,
    document.body,
  );
}

/**
 * Shared storefront header: Christmas lights and sale strip, logo, links,
 * Christmas Sale pill, search, light/dark switch, account and cart. The
 * lights and sale parts come off on their own (sale and lights: 5 Jan).
 * The props are kept so existing pages still compile.
 */
export function StorefrontHeader(_props: { showInfoBar?: boolean; showCategoryNav?: boolean } = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();
  const { count, hydrated } = useCart();
  const { active: saleActive, christmas } = useSale();

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    setSearchOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const showCount = hydrated && count > 0;
  const cartLabel = showCount ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart";

  return (
    <>
      {NEW_LANDING && saleActive && <TopStrip />}
      {!NEW_LANDING && (christmas || saleActive) && (
        <div className="rv-topstrip">
          {christmas && (
            <>
              <div className="rv-desk-only">
                <Lights />
              </div>
              <div className="rv-phone-only">
                <Lights small />
              </div>
            </>
          )}
          {saleActive && (
            <div className={`rv-strip-text${christmas ? "" : " rv-nolights"}`}>
              <span>Rev Christmas Sale: 20% off Rev Orion and Rev Aelia</span>
              <span className="rv-strip-gold rv-desk-only">First 10 to register get a free Rev Tab</span>
              <Link className="rv-strip-link rv-desk-only" href="/sale">
                Register now
              </Link>
            </div>
          )}
        </div>
      )}
    <header className="rv-header">
      <MobileMenu onClose={() => setMenuOpen(false)} open={menuOpen} saleActive={saleActive} />

      <div className="rv-bar">
        <button aria-label="Open menu" className="rv-iconbtn rv-menubtn" onClick={() => setMenuOpen(true)} type="button">
          <Menu aria-hidden size={20} />
        </button>
        <span className="rv-desk-only rv-contents">
          <StoreLogo />
        </span>
        <span className="rv-phone-only">
          <StoreLogo compact />
        </span>

        <Suspense fallback={<div className="rv-nav" />}>
          <Nav
            className="rv-nav"
            extra={
              saleActive && (
                <Link className="rv-salepill" href="/sale">
                  {christmas && <SantaCap />}
                  Christmas Sale
                </Link>
              )
            }
          />
        </Suspense>

        <div className="rv-actions">
          <button aria-expanded={searchOpen} aria-label="Search" className="rv-iconbtn" onClick={() => setSearchOpen((o) => !o)} type="button">
            <Search aria-hidden size={22} strokeWidth={1.9} />
          </button>
          <span className="rv-desk-only rv-contents">
            <ThemeToggle />
          </span>
          <Link aria-label={cartLabel} className="rv-iconbtn" href="/cart">
            <ShoppingCart aria-hidden size={22} strokeWidth={1.9} />
            {showCount && <span className="rv-cartcount">{count > 9 ? "9+" : count}</span>}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="rv-searchrow">
          <form className="rv-searchform" onSubmit={onSearch} role="search" style={{ margin: "0 16px", maxWidth: 720, marginInline: "auto" }}>
            <input aria-label="Search products" autoFocus name="q" placeholder="Search laptops, tablets, mini PCs" type="search" />
            <button type="submit">Search</button>
          </form>
        </div>
      )}
    </header>
    </>
  );
}
