"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import {
  discountPercent, displayName, formatNaira, isPurchasable, productEnquiryMessage, specSummary, STOCK_LABEL,
  type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import styles from "./product-card.module.css";

/** Product card for the shop and "more like this" grids. */
export function ProductCard({ product }: { product: Product }) {
  const cart = useCart();
  const href = `/products/${product.id}`;
  const off = discountPercent(product);
  const inCart = cart.qtyOf(product.id) > 0;
  const priced = product.price !== null;
  const stockClass = product.stock === "in_stock" ? styles.stockOk : styles.stockMuted;

  return (
    <article className={styles.card}>
      <Link aria-label={`View ${displayName(product)}`} className={`${styles.media} ${product.image && priced ? styles.mediaTint : ""}`} href={href}>
        {product.image ? (
          <Image alt="" className={styles.img} height={180} sizes="260px" src={product.image} width={240} />
        ) : (
          <span className={styles.noPhoto}>Photo available on request</span>
        )}
        {off > 0 && <span className={styles.badge}>-{off}%</span>}
      </Link>
      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link href={href}>{displayName(product)}</Link>
        </h3>
        <p className={styles.spec}>{specSummary(product)}</p>
        <p className={styles.priceRow}>
          {priced ? (
            <>
              <strong className={styles.price}>{formatNaira(product.price!)}</strong>
              {product.compareAtPrice && (
                <s className={styles.was}>
                  <span className={styles.srOnly}>Regular price </span>
                  {formatNaira(product.compareAtPrice)}
                </s>
              )}
            </>
          ) : (
            <strong className={`${styles.price} ${styles.priceMuted}`}>Price on request</strong>
          )}
        </p>
        <p className={`${styles.stock} ${stockClass}`}>{STOCK_LABEL[product.stock]}</p>
        {isPurchasable(product) ? (
          inCart ? (
            <Link className={`${styles.action} ${styles.actionDone}`} href="/cart">In your cart · View cart</Link>
          ) : (
            <button className={`${styles.action} ${styles.actionBuy}`} onClick={() => cart.add(product.id, 1)} type="button">
              Add to cart
            </button>
          )
        ) : (
          <a className={`${styles.action} ${styles.actionAsk}`} href={whatsappLink(productEnquiryMessage(product))} rel="noopener noreferrer" target="_blank">
            {priced ? "Ask a question" : "Ask for price"}
          </a>
        )}
      </div>
    </article>
  );
}
