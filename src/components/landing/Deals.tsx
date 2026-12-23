"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import { displayName, formatNaira, getProduct } from "@/lib/catalog";

const LAPTOPS = [
  { id: "orion", text: "11.6″ screen and 0.98 kg, for teachers who move between classrooms." },
  { id: "aelia", text: "A bigger 14″ screen, for administrators and senior staff." },
];

/** The two sale laptops, and the free Rev Tab while there are tablets left. */
export function Deals({ freeTab }: { freeTab: boolean }) {
  const cart = useCart();
  return (
    <section className="rv-section rv-wrap ld-deals" id="deals">
      <div className="rv-sec-head">
        <h2 className="rv-h2">Christmas deals</h2>
        <Link className="rv-link" href="/sale">
          See sale terms
        </Link>
      </div>
      <div className="ld-offers">
        {LAPTOPS.map(({ id, text }) => {
          const p = getProduct(id)!;
          const name = displayName(p);
          return (
            <article className="ld-offer" key={id}>
              <div className="ld-offer-pic">
                <Image alt="" height={675} src="/design/hero-orion.webp" width={900} />
              </div>
              <div className="ld-offer-body">
                <h3>{name}</h3>
                <p>{text}</p>
                <p className="ld-offer-price">
                  <strong>{formatNaira(p.price!)}</strong>
                  {p.compareAtPrice && (
                    <>
                      <s>
                        <span className="sr-only">Regular price </span>
                        {formatNaira(p.compareAtPrice)}
                      </s>
                      <b>20% off</b>
                    </>
                  )}
                </p>
                <div className="ld-offer-btns">
                  {cart.qtyOf(id) > 0 ? (
                    <Link className="rv-btn" href="/cart">
                      View cart
                    </Link>
                  ) : (
                    <button aria-label={`Add ${name} to cart`} className="rv-btn" onClick={() => cart.add(id, 1)} type="button">
                      Add to cart
                    </button>
                  )}
                  <Link aria-label={`${name} details`} className="rv-link" href={`/products/${id}`}>
                    Details
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {freeTab && (
        <article className="ld-offer-free" id="free-tab">
          <Image alt="Back of the Rev Tab 10″" height={270} src="/landing/rev-tab-back.webp" width={180} />
          <div>
            <h3>Buy and get a free Rev tablet</h3>
            <p>First 10 people only.</p>
          </div>
          <div className="ld-offer-btns">
            <Link className="rv-btn rv-btn-outline" href="/sale">
              Buy now
            </Link>
          </div>
        </article>
      )}
    </section>
  );
}
