"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import {
  discountPercent, displayName, formatNaira, isPurchasable, productEnquiryMessage, STOCK_LABEL,
  type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";

/**
 * Photo card for "Christmas deals" and "Popular laptops". The row grows the hovered card and shrinks the
 * rest (see .rv-dgrid in store.css). Details and Add to cart slide up on hover or keyboard focus, and are
 * always shown on touch screens. The −20% voucher tag only shows while the sale runs (discountPercent is
 * zero once it ends), so it goes off by itself on 22 December.
 */
export function DealCard({ product, blurb }: { product: Product; blurb?: string }) {
  const cart = useCart();
  const href = `/products/${product.id}`;
  const off = discountPercent(product);
  const priced = product.price !== null;
  const inCart = cart.qtyOf(product.id) > 0;
  const text = blurb ?? product.blurb;

  return (
    <article className="rv-dc">
      <div aria-hidden className="rv-dc-glow" />
      {product.image && (
        <Image alt="" className="rv-dc-photo" height={420} sizes="(max-width: 900px) 90vw, 520px" src={product.image} width={560} />
      )}
      {off > 0 && (
        <span aria-label={`${off}% off`} className="rv-dc-tag">
          <span className="rv-dc-tag-tilt">
            <i className="rv-dc-tag-string" />
            <span className="rv-dc-tag-body">
              −{off}%<i />
            </span>
          </span>
        </span>
      )}
      <div className="rv-dc-info">
        <h3>
          <Link className="rv-dc-link" href={href}>
            {displayName(product)}
          </Link>
        </h3>
        {text && <p className="rv-dc-text">{text}</p>}
        <p className="rv-dc-price">
          {priced ? (
            <>
              <strong>{formatNaira(product.price!)}</strong>
              {product.compareAtPrice && (
                <s>
                  <span className="sr-only">Regular price </span>
                  {formatNaira(product.compareAtPrice)}
                </s>
              )}
            </>
          ) : (
            <strong>Price on request</strong>
          )}
        </p>
        <div className="rv-dc-act">
          <Link className="rv-dc-outline" href={href}>
            Details
          </Link>
          {isPurchasable(product) ? (
            inCart ? (
              <Link className="rv-dc-main" href="/cart">
                View cart
              </Link>
            ) : (
              <button className="rv-dc-main" onClick={() => cart.add(product.id, 1)} type="button">
                Add to cart
              </button>
            )
          ) : (
            <a className="rv-dc-main" href={whatsappLink(productEnquiryMessage(product))} rel="noopener noreferrer" target="_blank">
              {priced ? STOCK_LABEL[product.stock] : "Ask for price"}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** The green free Rev Tab card (Christmas sale only). */
export function FreeTabCard() {
  return (
    <article className="rv-dc rv-dc-green">
      <div aria-hidden className="rv-dc-glow" />
      <Image alt="" className="rv-dc-photo rv-dc-photo-tall" height={300} sizes="260px" src="/design/rev-tab-back.webp" width={200} />
      <div className="rv-dc-info">
        <h3>
          <Link className="rv-dc-link" href="/sale">
            Rev Tab 10″
          </Link>
        </h3>
        <p className="rv-dc-text">Free for the first 10 to register.</p>
        <p className="rv-dc-price">
          <strong>Free</strong>
        </p>
        <div className="rv-dc-act">
          <Link className="rv-dc-outline" href="/sale">
            Details
          </Link>
          <Link className="rv-dc-main" href="/sale">
            Claim a spot
          </Link>
        </div>
      </div>
    </article>
  );
}
