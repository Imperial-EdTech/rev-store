"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import { displayName, formatNaira, getProduct } from "@/lib/catalog";

const CARDS = [
  {
    id: "orion",
    tone: "o",
    text: "Compact and light, for teachers who move between classrooms.",
    facts: "11.6″ screen, 0.98 kg, 2 years warranty",
  },
  { id: "aelia", tone: "a", text: "More screen for administrators and senior staff.", facts: "14″ screen, 1.3 kg, 2 years warranty" },
];

function Bauble() {
  return (
    <svg aria-label="20% off" className="ld-deal-ball" role="img" viewBox="0 0 120 210">
      <path d="M60 -10V92" stroke="currentColor" strokeWidth="2.5" />
      <rect fill="#e0ab4d" height="15" rx="4" width="20" x="50" y="86" />
      <circle cx="60" cy="150" fill="var(--z-ball)" r="52" />
      <path d="M24 128A42 42 0 0 1 48 110" fill="none" opacity=".55" stroke="#fff" strokeLinecap="round" strokeWidth="7" />
      <g fill="var(--z-balltxt)" fontFamily="Sora, sans-serif" textAnchor="middle">
        <text fontSize="31" fontWeight="800" x="60" y="154">
          20%
        </text>
        <text fontSize="18" fontWeight="700" x="60" y="176">
          off
        </text>
      </g>
    </svg>
  );
}

/** The two sale laptops, and the free Rev Tab strip while there are tablets left. */
export function Deals({ freeTab }: { freeTab: boolean }) {
  const cart = useCart();
  return (
    <section className="rv-section rv-wrap ld-deal-deals" id="deals">
      <div className="rv-sec-head">
        <h2 className="rv-h2">Christmas deals</h2>
        <Link className="rv-link" href="/sale">
          See sale terms
        </Link>
      </div>
      <div className="ld-deal-row">
        {CARDS.map(({ id, tone, text, facts }) => {
          const p = getProduct(id)!;
          return (
            <article className={`ld-deal-card ld-deal-${tone}`} key={id}>
              <div aria-hidden className="ld-deal-fall" />
              <Bauble />
              <div className="ld-deal-top">
                <h3>{displayName(p)}</h3>
                <p>{text}</p>
              </div>
              <svg aria-hidden className="ld-deal-ground" preserveAspectRatio="none" viewBox="0 0 700 260">
                <path d="M0 46C120 6 250 62 390 34S610 8 700 40V260H0Z" fill="#fff" opacity=".45" />
                <path d="M0 74C140 34 300 88 440 60S620 44 700 70V260H0Z" fill="var(--z-snow)" />
              </svg>
              <div className="ld-deal-pic">
                <Image alt="" height={675} src="/design/hero-orion.webp" width={900} />
              </div>
              <div className="ld-deal-buy">
                <div>
                  <p className="ld-deal-price">
                    <strong>{formatNaira(p.price!)}</strong>
                    {p.compareAtPrice && (
                      <s>
                        <span className="sr-only">Regular price </span>
                        {formatNaira(p.compareAtPrice)}
                      </s>
                    )}
                  </p>
                  <p className="ld-deal-facts">{facts}</p>
                </div>
                <div className="ld-deal-btns">
                  {cart.qtyOf(id) > 0 ? (
                    <Link className="rv-btn" href="/cart">
                      View cart
                    </Link>
                  ) : (
                    <button aria-label={`Add ${displayName(p)} to cart`} className="rv-btn" onClick={() => cart.add(id, 1)} type="button">
                      Add to cart
                    </button>
                  )}
                  <Link aria-label={`${displayName(p)} details`} className="ld-deal-more" href={`/products/${id}`}>
                    Details
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {freeTab && (
        <article className="ld-deal-tab" id="free-tab">
          <div className="ld-deal-tab-pic">
            <Image alt="Back of the Rev Tab 10″" height={270} src="/landing/rev-tab-back.webp" width={180} />
          </div>
          <div>
            <h3>Buy and get a free Rev tablet</h3>
            <p>First 10 people only.</p>
          </div>
          <div className="ld-deal-btns">
            <Link className="rv-btn rv-btn-white" href="/sale">
              Buy now
            </Link>
            <Link aria-label="Rev Tab details" className="ld-deal-more" href="/products/tab">
              Details
            </Link>
          </div>
        </article>
      )}
    </section>
  );
}
