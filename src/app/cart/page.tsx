"use client";

import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/cart/cart-context";
import { displayName, formatNaira, isMdmTracked } from "@/lib/catalog";
import { BANK_ACCOUNT } from "@/lib/contact";
import { NEW_LANDING } from "@/lib/landing";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";
import styles from "./cart.module.css";

export default function CartPage() {
  const { items, count, subtotal, hydrated, setQty, remove, clear } = useCart();
  const sale = useSale();

  const regularTotal = items.reduce((s, i) => s + (i.product.compareAtPrice ?? i.product.price) * i.qty, 0);
  const discount = Math.max(0, regularTotal - subtotal);
  const hasTracked = items.some((i) => isMdmTracked(i.product.id));

  return (
    <div className={styles.page}>
      <StorefrontHeader />

      <main className={styles.main}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Your cart</h1>
          {hydrated && count > 0 && <p className={styles.meta}>{count} item{count === 1 ? "" : "s"}</p>}
        </div>

        {!hydrated ? (
          <div aria-busy="true" className={styles.skeleton} />
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}><ShoppingCart aria-hidden size={26} /></span>
            <h2>Your cart is empty</h2>
            <p>Laptops you add from the shop will appear here.</p>
            <Link className={styles.btnBuy} href="/products">Browse the shop</Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <section aria-label="Items in your cart" className={styles.lines}>
              <ul>
                {items.map(({ product, qty, lineTotal }) => (
                  <li className={styles.line} key={product.id}>
                    <Link aria-label={product.name} className={styles.thumb} href={`/products/${product.id}`}>
                      {product.image && (
                        <Image alt="" height={72} src={product.image} style={{ width: "auto", height: "auto", maxWidth: 104, maxHeight: 72 }} width={104} />
                      )}
                    </Link>

                    <div className={styles.info}>
                      <h2 className={styles.name}><Link href={`/products/${product.id}`}>{displayName(product)}</Link></h2>
                      <p className={styles.sub}>
                        {isMdmTracked(product.id) ? "Includes Office and MDM · " : ""}{formatNaira(product.price)} each
                      </p>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <p className={styles.was}>Was {formatNaira(product.compareAtPrice)}</p>
                      )}
                      <button className={styles.remove} onClick={() => remove(product.id)} type="button">
                        <Trash2 aria-hidden size={15} /> Remove
                        <span className={styles.srOnly}> {product.name}</span>
                      </button>
                    </div>

                    <div className={styles.right}>
                      <div aria-label={`Quantity for ${product.name}`} className={styles.stepper} role="group">
                        <button aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(product.id, qty - 1)} type="button">
                          <Minus aria-hidden size={15} />
                        </button>
                        <span aria-live="polite">{qty}</span>
                        <button aria-label="Increase quantity" disabled={qty >= MAX_QTY_PER_LINE} onClick={() => setQty(product.id, qty + 1)} type="button">
                          <Plus aria-hidden size={15} />
                        </button>
                      </div>
                      <p className={styles.lineTotal}>{formatNaira(lineTotal)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className={styles.linesFooter}>
                <Link href="/products">Continue shopping</Link>
                <button onClick={clear} type="button">Empty cart</button>
              </div>
            </section>

            <aside aria-labelledby="cart-summary" className={styles.summary}>
              <h2 className={styles.h2} id="cart-summary">Order summary</h2>
              {discount > 0 && (
                <>
                  <div className={styles.row}><span>Regular price</span><span>{formatNaira(regularTotal)}</span></div>
                  <div className={`${styles.row} ${styles.save}`}><span>Christmas discount</span><span>-{formatNaira(discount)}</span></div>
                </>
              )}
              <div className={styles.row}><span>Delivery</span><span>Confirmed at checkout</span></div>
              <div className={styles.totalRow}>
                <strong>Total</strong>
                <strong className={styles.total}>{formatNaira(subtotal)}</strong>
              </div>
              {sale.active && hasTracked && (
                <p className={styles.note}>
                  {NEW_LANDING
                    ? `The first ${FREE_TAB_SPOTS} people to buy a Rev Orion or Rev Aelia also get a free Rev Tab.`
                    : `Registered among the first ${FREE_TAB_SPOTS}? Use the same phone number at checkout to claim your free Rev Tab.`}
                </p>
              )}
              <Link className={styles.checkout} href="/checkout">Continue to checkout</Link>
              <p className={styles.fine}>
                {BANK_ACCOUNT
                  ? "You’ll pay by bank transfer and send your payment confirmation to us on WhatsApp."
                  : "You’ll send your order to us on WhatsApp, and we’ll reply with payment details."}
              </p>
            </aside>
          </div>
        )}
      </main>

      <StorefrontFooter />
    </div>
  );
}
