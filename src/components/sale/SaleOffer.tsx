"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import { formatNaira, getProduct } from "@/lib/catalog";
import { FREE_TAB_LAPTOPS } from "@/lib/landing";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useFreeTabsLeft } from "@/lib/use-free-tabs";
import { useSale } from "@/lib/use-sale";
import styles from "./sale.module.css";

/** Buy straight from the sale page. No registration: a paid order is what counts towards the free tablets. */
function BuyCard() {
  const cart = useCart();
  const left = useFreeTabsLeft();
  return (
    <div className={styles.card}>
      <div className={styles.cardHead}>
        <h2 className={styles.title} style={{ fontSize: 24 }}>Buy now</h2>
        {left !== null && (
          <span className={styles.count}>{left === 0 ? "All tablets claimed" : `${left} of ${FREE_TAB_SPOTS} tablets left`}</span>
        )}
      </div>
      {FREE_TAB_LAPTOPS.map((id) => {
        const p = getProduct(id)!;
        return (
          <div key={id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px", padding: "16px 0", borderTop: "1px solid #E7E1DE" }}>
            <Image alt="" height={90} src={p.image!} style={{ width: 120, height: "auto" }} width={120} />
            <span style={{ flex: "1 1 150px", display: "flex", flexDirection: "column", gap: 4 }}>
              <Link href={`/products/${id}`} style={{ fontSize: 17, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4 }}>{p.name}</Link>
              <span>
                <strong style={{ fontSize: 20 }}>{formatNaira(p.price!)}</strong>{" "}
                {p.compareAtPrice && <s style={{ color: "#5F5755" }}>{formatNaira(p.compareAtPrice)}</s>}
              </span>
            </span>
            {cart.qtyOf(id) > 0 ? (
              <Link className={styles.btnBuy} href="/cart">View cart</Link>
            ) : (
              <button aria-label={`Add ${p.name} to cart`} className={styles.btnBuy} onClick={() => cart.add(id, 1)} type="button">
                Add to cart
              </button>
            )}
          </div>
        );
      })}
      <p style={{ margin: 0, lineHeight: 1.6 }}>No registration needed. Your place counts when your payment is confirmed.</p>
    </div>
  );
}

export function SaleOffer() {
  const { active, ready, left } = useSale();

  if (!active) {
    return (
      <div className={styles.ended}>
        <h1 className={styles.title} style={{ fontSize: 36 }}>The Christmas Sale has ended</h1>
        <p style={{ margin: 0, lineHeight: 1.7, color: "#3F3835" }}>
          Thank you to everyone who bought. Rev laptops are still available at their regular prices.
        </p>
        <Link className={styles.btnBuy} href="/products">Shop all devices</Link>
      </div>
    );
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <p style={{ margin: 0, fontWeight: 700, color: "#F3C46B" }}>Revrica Christmas Sale</p>
            <h1 className={`${styles.title} ${styles.h1}`}>The first {FREE_TAB_SPOTS} to buy get a Rev Tab, free</h1>
            <p style={{ margin: 0, color: "#EBD8D5", lineHeight: "28px", fontSize: 17 }}>
              And Rev Orion and Rev Aelia are 20% off until Tuesday, 5 January.
            </p>
            <p style={{ margin: 0, fontSize: 18 }}>
              <strong style={{ fontWeight: 800 }}>
                {ready ? left.days : "--"} days, {ready ? left.hours : "--"} hours
              </strong>{" "}
              <span style={{ color: "#EBD8D5" }}>left</span>
            </p>
            <div className={styles.tabRow}>
              <Image alt="Rev Tab 10 inch, back view" height={330} src="/devices/rev_tablet.png"
                style={{ width: 220, height: 330, objectFit: "contain", transform: "rotate(-6deg)" }} width={220} />
              <ul className={styles.tabSpecs}>
                <li><strong style={{ color: "#fff" }}>Rev Tab 10″</strong></li>
                <li>10.1″ IPS display</li>
                <li>Android 13 with Play Store</li>
                <li>Up to 10 hours of battery</li>
                <li>2 years warranty, local support</li>
              </ul>
            </div>
          </div>
          <BuyCard />
        </div>
      </section>

      <main className={styles.main}>
        <section className={styles.row}>
          <div className={styles.rowHead}><h2 className={`${styles.title} ${styles.h2}`}>What happens next</h2></div>
          <ol className={styles.rowBody}>
            <li><strong>You buy at the sale price.</strong> Add a Rev Orion or Rev Aelia to your cart and check out.</li>
            <li><strong>We confirm your payment.</strong> That sets your place, so tablets are first come, first served.</li>
            <li><strong>We tell you on WhatsApp.</strong> If you are among the first {FREE_TAB_SPOTS}, your Rev Tab comes with your laptop.</li>
          </ol>
        </section>

        <section className={styles.row}>
          <div className={styles.rowHead}><h2 className={`${styles.title} ${styles.h2}`}>Sale terms</h2></div>
          <ul className={styles.rowBody} style={{ color: "#3F3835", lineHeight: "32px" }}>
            <li>20% off applies to Rev Orion 12″ and Rev Aelia 14″.</li>
            <li>One free Rev Tab per person, for the first {FREE_TAB_SPOTS} people to buy and pay for a Rev Orion or Rev Aelia.</li>
            <li>The sale ends on 5 January 2027.</li>
          </ul>
        </section>
      </main>
    </>
  );
}
