"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GiftTag } from "@/components/Festive";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/cart/cart-context";
import {
  BULK_ORDER_LABEL, STOCK_LABEL, chipSpecs, discountPercent, displayName, formatNaira, getCategory, getProduct, PRODUCTS,
  isMdmTracked, isPurchasable, productEnquiryMessage, specValue, type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { SALE_ENDS_AT } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";

/** Rev laptops come with Office and work with Revlock MDM, a tool for owners to keep track of their own devices. */
const REV_LAPTOPS = ["orion", "aelia"].filter(isMdmTracked);

const LEDE: Record<string, string> = {
  aelia: "A 14″ screen with a splash-resistant keyboard, made for work and school.",
};

function BuyControls({ product, qty, setQty }: { product: Product; qty: number; setQty: (n: number) => void }) {
  const cart = useCart();
  const inCart = cart.qtyOf(product.id) > 0;
  if (!isPurchasable(product)) return null;
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
      {!inCart && (
        <div aria-label="Quantity" className="rv-qty" role="group">
          <button aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(qty - 1)} type="button">−</button>
          <span aria-live="polite" style={{ minWidth: 28, textAlign: "center", fontWeight: 800 }}>{qty}</span>
          <button aria-label="Increase quantity" disabled={qty >= MAX_QTY_PER_LINE} onClick={() => setQty(qty + 1)} type="button">+</button>
        </div>
      )}
      {inCart ? (
        <Link className="rv-btn" href="/cart" style={{ flex: 1, height: 56, fontSize: 16 }}>In your cart · View cart</Link>
      ) : (
        <button className="rv-btn" onClick={() => cart.add(product.id, qty)} style={{ flex: 1, height: 56, fontSize: 16 }} type="button">Add to cart</button>
      )}
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const { active: saleActive, left } = useSale();
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const category = getCategory(product.category);
  const off = discountPercent(product);
  const saving = product.compareAtPrice && product.price !== null ? product.compareAtPrice - product.price : 0;
  const onSale = saving > 0;
  const rev = REV_LAPTOPS.includes(product.id);
  const inCart = cart.qtyOf(product.id) > 0;
  const siblings = PRODUCTS.filter((p) => p.name === product.name && p.category === product.category && p.variant);
  const photos = product.gallery?.length ? product.gallery : product.image ? [product.image] : [];
  const endDate = new Date(SALE_ENDS_AT).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
  const enquiry = whatsappLink(productEnquiryMessage(product));
  const chips = [...chipSpecs(product), specValue(product, "Weight")].filter((c): c is string => Boolean(c));

  return (
    <main className="rv-main rv-wrap" style={{ paddingTop: 28, paddingBottom: 80, gap: 72 }}>
      <nav aria-label="Breadcrumb" className="rv-muted" style={{ fontSize: 13 }}>
        <Link href="/">Home</Link> / <Link href={`/products?category=${category.id}`}>{category.label}</Link> / {product.name}
      </nav>

      <section className="rv-pdp" style={{ marginTop: -44 }}>
        <div className={photos.length > 1 ? "rv-gallery" : undefined}>
          {photos.length > 1 && (
            <div className="rv-thumbs">
              {photos.map((src, n) => (
                <button aria-label={`Show photo ${n + 1}`} aria-pressed={n === shot} className="rv-thumb" key={`${src}-${n}`} onClick={() => setShot(n)} type="button">
                  <Image alt="" height={80} sizes="92px" src={src} width={80} />
                </button>
              ))}
            </div>
          )}
          <div className="rv-stage">
            {photos.length ? (
              <Image alt={displayName(product)} height={600} priority sizes="(max-width: 900px) 90vw, 620px" src={photos[shot] ?? photos[0]} width={760} />
            ) : (
              <span className="rv-note">Photo available on request</span>
            )}
            {onSale && <span style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><GiftTag big>{`−${off}%`}</GiftTag></span>}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div>
            <span style={{ color: "var(--link)", fontWeight: 800, fontSize: 14 }}>Rev {category.label.toLowerCase().replace("pcs", "PCs")}{product.variant ? ` · ${product.variant}` : ""}</span>
            <h1 style={{ fontSize: 44, lineHeight: 1.08, marginTop: 8 }}>{product.name}</h1>
            <p className="rv-muted" style={{ fontSize: 17, lineHeight: 1.6, marginTop: 12 }}>{product.lede ?? LEDE[product.id] ?? product.summary}</p>
          </div>

          {product.price !== null ? (
            <>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
                <strong style={{ fontFamily: "Sora, sans-serif", fontSize: 40 }}>{formatNaira(product.price)}</strong>
                {onSale && (
                  <>
                    <s className="rv-muted" style={{ fontSize: 18 }}><span className="sr-only">Regular price </span>{formatNaira(product.compareAtPrice!)}</s>
                    <span className="rv-save">Save {formatNaira(saving)}</span>
                  </>
                )}
              </div>
              {onSale && saleActive && (
                <div className="rv-salebox" style={{ color: "var(--text)" }}>
                  <span><strong>Christmas Sale</strong> ends {endDate}</span>
                  <strong style={{ color: "var(--link)" }}>{String(left.days)}d {String(left.hours).padStart(2, "0")}h</strong>
                </div>
              )}
            </>
          ) : (
            <div>
              <strong style={{ fontFamily: "Sora, sans-serif", fontSize: 28 }}>{BULK_ORDER_LABEL}</strong>
              <p className="rv-muted" style={{ marginTop: 6 }}>Sold in bulk. Message us on WhatsApp for the minimum order, price and delivery time.</p>
            </div>
          )}

          {product.stock !== "in_stock" && (
            <p className="rv-muted" style={{ fontSize: 14, fontWeight: 800, margin: 0 }}>● {STOCK_LABEL[product.stock]}</p>
          )}

          <div className="rv-chips">
            {chips.map((c) => <span className="rv-chip" key={c} style={{ fontSize: 13, padding: "7px 14px" }}>{c}</span>)}
          </div>

          {siblings.length > 1 && (
            <div aria-label="Configuration" role="group" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {siblings.map((v) => (
                <Link aria-current={v.id === product.id ? "page" : undefined} className="rv-pillbtn" href={`/products/${v.id}`} key={v.id}>
                  {v.variant}
                </Link>
              ))}
            </div>
          )}

          <BuyControls product={product} qty={qty} setQty={setQty} />
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="rv-btn rv-btn-outline" href="/apply/school" style={{ flex: 1, minWidth: 180 }}>Request a bulk quote</Link>
            <a className="rv-btn rv-btn-outline" href={enquiry} rel="noopener noreferrer" style={{ flex: 1, minWidth: 180 }} target="_blank">
              {isPurchasable(product) ? "Ask on WhatsApp" : "Request a quote on WhatsApp"}
            </a>
          </div>

          <div className="rv-bullets">
            <div><i /><div><strong>Local support</strong><p className="rv-muted" style={{ fontSize: 14, marginTop: 2 }}>In Ikeja, Lagos and on WhatsApp.</p></div></div>
            <div><i /><div><strong>Bulk and school orders</strong><p className="rv-muted" style={{ fontSize: 14, marginTop: 2 }}>Send us the quantity and we reply with a quote.</p></div></div>
            <div><i /><div><strong>2 years warranty</strong><p className="rv-muted" style={{ fontSize: 14, marginTop: 2 }}>Ask us about cover for your Rev.</p></div></div>
            {rev && (
              <div><i /><div><strong>Revlock MDM, for your own devices</strong><p className="rv-muted" style={{ fontSize: 14, marginTop: 2 }}>A tool that helps the owner, school or business keep track of the laptops they are responsible for. Revrica does not track your device without your agreement. <Link className="rv-link" href="/privacy#mdm">Read how it works</Link>.</p></div></div>
            )}
          </div>
        </div>
      </section>

      {product.story && (
        <section className="rv-two">
          <div>
            <h2 style={{ fontSize: 34, lineHeight: 1.15 }}>{product.story.title}</h2>
            <p className="rv-muted" style={{ lineHeight: 1.7, marginTop: 14, fontSize: 16 }}>{product.story.text}</p>
          </div>
        </section>
      )}

      <section className="rv-two">
        <h2 style={{ fontSize: 34 }}>Specifications</h2>
        <div>
          {product.specs.map((s) => (
            <div className="rv-factrow" key={s.label}><span>{s.label}</span><strong>{s.value}</strong></div>
          ))}
          <div style={{ borderTop: "1px solid var(--line)" }} />
        </div>
      </section>

      {/* Phone: the buy actions stay in reach at the bottom of the screen. */}
      <div className="rv-stickybar">
        <a className="rv-btn rv-btn-outline" href={enquiry} rel="noopener noreferrer" target="_blank">WhatsApp</a>
        {isPurchasable(product) ? (
          inCart ? (
            <Link className="rv-btn" href="/cart">View cart</Link>
          ) : (
            <button className="rv-btn" onClick={() => cart.add(product.id, qty)} type="button">Add to cart</button>
          )
        ) : (
          <a className="rv-btn" href={enquiry} rel="noopener noreferrer" target="_blank">Request a quote</a>
        )}
      </div>
    </main>
  );
}
