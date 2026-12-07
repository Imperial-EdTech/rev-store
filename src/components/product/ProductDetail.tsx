"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/cart/cart-context";
import {
  BULK_ORDER_LABEL, STOCK_LABEL, discountPercent, displayName, formatNaira, getCategory, getProduct,
  isMdmTracked, isPurchasable, productEnquiryMessage, type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { FREE_TAB_SPOTS, SALE_ENDS_AT } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";
import styles from "./product-detail.module.css";

/** Rev laptops come with Office and can be tracked with MDM. */
const REV_LAPTOPS = ["orion", "aelia"].filter(isMdmTracked);

const LEDE: Record<string, string> = {
  orion: "Under a kilo, with a splash-resistant keyboard and up to 8 hours on a charge.",
  aelia: "A 14″ screen with a splash-resistant keyboard, made for work and school.",
};

const specValue = (p: Product, label: string) => p.specs.find((s) => s.label === label)?.value;

function facts(p: Product): [string, string][] {
  const rev = REV_LAPTOPS.includes(p.id);
  const rows: [string, string | undefined][] = [
    ["Software", rev ? "Windows 11 Home and Office" : specValue(p, "Operating system")],
    ["Tracking", rev ? "MDM device tracking" : undefined],
    ["Memory", [specValue(p, "Memory"), specValue(p, "Storage")].filter(Boolean).join(" · ") || undefined],
    ["Screen", specValue(p, "Display")],
    ["Weight", specValue(p, "Weight")],
    ["Warranty", specValue(p, "Warranty")],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

function BuyControls({ product, qty, setQty }: { product: Product; qty: number; setQty: (n: number) => void }) {
  const cart = useCart();
  const inCart = cart.qtyOf(product.id) > 0;
  if (!isPurchasable(product)) return null;
  return (
    <div className={styles.buyRow}>
      {!inCart && (
        <div aria-label="Quantity" className={styles.qty} role="group">
          <button aria-label="Decrease quantity" className={styles.qtyBtn} disabled={qty <= 1} onClick={() => setQty(qty - 1)} type="button">−</button>
          <span aria-live="polite" className={styles.qtyVal}>{qty}</span>
          <button aria-label="Increase quantity" className={styles.qtyBtn} disabled={qty >= MAX_QTY_PER_LINE} onClick={() => setQty(qty + 1)} type="button">+</button>
        </div>
      )}
      {inCart ? (
        <Link className={`${styles.buy} ${styles.buyDone}`} href="/cart">In your cart · View cart</Link>
      ) : (
        <button className={styles.buy} onClick={() => cart.add(product.id, qty)} type="button">Add to cart</button>
      )}
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const { active: saleActive } = useSale();
  const [qty, setQty] = useState(1);
  const category = getCategory(product.category);
  const off = discountPercent(product);
  const saving = product.compareAtPrice && product.price !== null ? product.compareAtPrice - product.price : 0;
  const onSale = saving > 0;
  const rev = REV_LAPTOPS.includes(product.id);
  const inCart = cart.qtyOf(product.id) > 0;
  const stockClass = product.stock === "in_stock" ? styles.stockOk : product.stock === "on_request" ? styles.stockWarn : styles.stockBad;
  const endDate = new Date(SALE_ENDS_AT).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Lagos" });
  const enquiry = whatsappLink(productEnquiryMessage(product));

  return (
    <main className={styles.main}>
      <p className={styles.crumbs}>
        <Link href="/">Home</Link> / <Link href={`/products?category=${category.id}`}>{category.label}</Link> / {product.name}
      </p>

      <div className={styles.layout}>
        <div className={styles.media}>
          <div className={styles.stage}>
            {product.image ? (
              <Image alt={displayName(product)} className={styles.stageImg} height={500} priority src={product.image} width={700} />
            ) : (
              <span className={styles.noPhoto}>Photo available on request</span>
            )}
          </div>
        </div>

        <div className={styles.info}>
          <div>
            <h1 className={`${styles.title} ${styles.name}`}>{displayName(product)}</h1>
            <p className={styles.lede}>{LEDE[product.id] ?? product.summary}</p>
          </div>

          {product.price !== null ? (
            <div className={`${styles.priceBox} ${onSale ? styles.priceBoxSale : ""}`}>
              <p className={styles.priceRow}>
                <strong className={styles.price}>{formatNaira(product.price)}</strong>
                {onSale && (
                  <>
                    <s className={styles.was}><span style={{ position: "absolute", left: -9999 }}>Regular price </span>{formatNaira(product.compareAtPrice!)}</s>
                    <span className={styles.off}>-{off}%</span>
                  </>
                )}
              </p>
              <p className={styles.priceNote}>
                {onSale ? `Christmas price until ${endDate}. You save ${formatNaira(saving)}.` : "Price per unit, paid in full."}
              </p>
            </div>
          ) : (
            <div className={styles.priceBox}>
              <p className={styles.priceRow}><strong className={styles.price} style={{ fontSize: 26 }}>{BULK_ORDER_LABEL}</strong></p>
              <p className={styles.priceNote}>Sold in bulk. Message us on WhatsApp for the minimum order, price and delivery time.</p>
            </div>
          )}

          <p className={`${styles.stock} ${stockClass}`}>{STOCK_LABEL[product.stock]}</p>

          {rev && (
            <div className={styles.variants}>
              <span className={styles.variantLabel} id="variant-label">Screen size</span>
              <div aria-labelledby="variant-label" className={styles.variantRow} role="group">
                {REV_LAPTOPS.map((id) => {
                  const v = getProduct(id)!;
                  const on = id === product.id;
                  return (
                    <Link aria-current={on ? "page" : undefined} className={`${styles.variant} ${on ? styles.variantOn : ""}`} href={`/products/${id}`} key={id}>
                      {v.name.replace("Rev ", "").replace("″", "″ ").trim()}
                      {!on && v.price !== null ? ` · ${formatNaira(v.price)}` : ""}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <BuyControls product={product} qty={qty} setQty={setQty} />
          <a className={styles.ghost} href={enquiry} rel="noopener noreferrer" target="_blank">
            {isPurchasable(product) ? "Ask a question on WhatsApp" : "Request a quote on WhatsApp"}
          </a>

          <dl className={styles.facts}>
            {facts(product).map(([k, v]) => (
              <div className={styles.fact} key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {rev && (
        <section className={styles.band}>
          <div className={styles.bandCol}>
            <h2 className={`${styles.title} ${styles.h2}`}>Office, ready for the first day</h2>
            <p>Type a lesson note, keep your accounts or build a presentation without shopping for software first.</p>
          </div>
          <div className={styles.bandCol}>
            <h2 className={`${styles.title} ${styles.h2}`}>Tracking with MDM</h2>
            <p>The owner, school or business can keep track of the laptop. We explain what is collected before you pay.</p>
          </div>
        </section>
      )}

      <section className={styles.row}>
        <div className={styles.rowHead}><h2 className={`${styles.title} ${styles.h2}`}>Full specifications</h2></div>
        <div className={styles.rowBody}>
          <table className={styles.specs}>
            <tbody>
              {product.specs.map((s) => (
                <tr key={s.label}><th scope="row">{s.label}</th><td>{s.value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {saleActive && rev && (
        <Link className={styles.saleBanner} href="/sale">
          <Image alt="Rev Tab" height={106} src="/devices/rev_tablet.png" style={{ objectFit: "contain" }} width={70} />
          <span className={styles.saleBannerText}>
            <strong className={styles.title} style={{ fontSize: 22, fontWeight: 600 }}>
              Be one of the first {FREE_TAB_SPOTS} and get a free Rev Tab
            </strong>
            <span style={{ color: "#CFC6C2", fontSize: 14 }}>Register for the Christmas Sale before you buy.</span>
          </span>
          <span className={styles.saleBannerBtn}>Register</span>
        </Link>
      )}

      {/* Phone: the buy actions stay in reach at the bottom of the screen. */}
      <div className={styles.bar}>
        <a className={styles.barWa} href={enquiry} rel="noopener noreferrer" target="_blank">WhatsApp</a>
        {isPurchasable(product) ? (
          inCart ? (
            <Link className={styles.barBuy} href="/cart">View cart</Link>
          ) : (
            <button className={styles.barBuy} onClick={() => cart.add(product.id, qty)} type="button">Add to cart</button>
          )
        ) : (
          <a className={styles.barBuy} href={enquiry} rel="noopener noreferrer" target="_blank">Request a quote</a>
        )}
      </div>
    </main>
  );
}
