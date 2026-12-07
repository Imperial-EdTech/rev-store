"use client";

import Image from "next/image";
import Link from "next/link";
import { GiftTag } from "@/components/Festive";
import { useCart } from "@/lib/cart/cart-context";
import {
  chipSpecs, discountPercent, displayName, formatNaira, isPurchasable, productEnquiryMessage, STOCK_LABEL,
  type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";

/** Product card of the Christmas redesign: photo panel, gift tag, chips, price, buy button. */
export function StoreCard({ product, blurb, showChips = false, photoHeight }: {
  product: Product;
  blurb?: string;
  showChips?: boolean;
  photoHeight?: number;
}) {
  const cart = useCart();
  const href = `/products/${product.id}`;
  const off = discountPercent(product);
  const priced = product.price !== null;
  const inCart = cart.qtyOf(product.id) > 0;
  const chips = showChips ? chipSpecs(product) : [];

  return (
    <article className="rv-card">
      <Link aria-label={`View ${displayName(product)}`} className="rv-card-media" href={href} style={photoHeight ? { height: photoHeight } : undefined}>
        {product.image ?? product.gallery?.[0] ? (
          <Image alt={displayName(product)} height={360} sizes="(max-width: 900px) 80vw, 320px" src={(product.image ?? product.gallery?.[0])!} width={420} />
        ) : (
          <span className="rv-note">Photo available on request</span>
        )}
        {off > 0 && <GiftTag>{`−${off}%`}</GiftTag>}
      </Link>
      <div className="rv-card-body">
        <h3>
          <Link href={href}>{displayName(product)}</Link>
        </h3>
        {(blurb ?? product.blurb) && <p className="rv-desc">{blurb ?? product.blurb}</p>}
        {chips.length > 0 && (
          <div className="rv-chips">
            {chips.map((c) => (
              <span className="rv-chip" key={c}>{c}</span>
            ))}
          </div>
        )}
        <p className="rv-price">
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
            <strong style={{ fontSize: 18, color: "var(--muted)" }}>Price on request</strong>
          )}
        </p>
        {isPurchasable(product) ? (
          inCart ? (
            <Link className="rv-btn" href="/cart">In your cart · View cart</Link>
          ) : (
            <button className="rv-btn" onClick={() => cart.add(product.id, 1)} type="button">Add to cart</button>
          )
        ) : (
          <a className="rv-btn rv-btn-outline" href={whatsappLink(productEnquiryMessage(product))} rel="noopener noreferrer" target="_blank">
            {priced ? STOCK_LABEL[product.stock] : "Ask for price"}
          </a>
        )}
      </div>
    </article>
  );
}
