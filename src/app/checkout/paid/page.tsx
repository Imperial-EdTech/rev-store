"use client";

import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { useCart } from "@/lib/cart/cart-context";
import { useCheckoutSession } from "@/lib/checkout/use-checkout-session";
import { whatsappLink } from "@/lib/contact";
import styles from "../checkout.module.css";

type State = "checking" | "paid" | "pending" | "failed" | "mismatch" | "unknown";

/** Where Paystack sends the customer after paying. The server asks Paystack what happened; the URL alone proves nothing. */
function Paid() {
  const reference = useSearchParams()?.get("reference") ?? "";
  const cart = useCart();
  const checkout = useCheckoutSession(cart);
  const [state, setState] = useState<State>("checking");
  const [orderRef, setOrderRef] = useState("");
  const cleared = useRef(false);

  useEffect(() => {
    if (!reference) {
      setState("unknown");
      return;
    }
    let cancelled = false;
    (async () => {
      // Paystack can take a few seconds to confirm, so ask a few times before saying "still processing".
      for (let attempt = 0; attempt < 6 && !cancelled; attempt++) {
        try {
          const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`, { cache: "no-store" });
          const body = await res.json();
          if (body.orderRef) setOrderRef(body.orderRef);
          if (body.state && body.state !== "pending") {
            if (!cancelled) setState(body.state);
            return;
          }
        } catch {
          /* try again */
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!cancelled) setState("pending");
    })();
    return () => {
      cancelled = true;
    };
  }, [reference]);

  // Paid: the cart and the saved checkout are done with.
  useEffect(() => {
    if (state === "paid" && cart.hydrated && checkout.ready && !cleared.current) {
      cleared.current = true;
      cart.clear();
      checkout.reset();
    }
  }, [state, cart, checkout]);

  const help = whatsappLink(`Hi Revrica! My order ${orderRef || reference.split(".")[0]} payment needs checking.`);

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.main}>
        <section className={`${styles.card} ${styles.done}`} style={{ maxWidth: 640 }}>
          {state === "checking" && (
            <>
              <Loader2 aria-hidden className="animate-spin" size={40} />
              <h1 className={styles.h2}>Confirming your payment…</h1>
              <p className={styles.lead}>This takes a few seconds. Please don’t close this page.</p>
            </>
          )}
          {state === "paid" && (
            <>
              <CheckCircle2 aria-hidden color="#146C43" size={44} />
              <h1 className={styles.h2}>Payment received. Thank you!</h1>
              <p className={styles.lead}>
                Your order <strong>{orderRef}</strong> is paid. Our team will contact you on WhatsApp or email to confirm delivery or pickup.
              </p>
              <Link className={styles.btnBuy} href="/products">Continue shopping</Link>
            </>
          )}
          {state === "pending" && (
            <>
              <Loader2 aria-hidden size={40} />
              <h1 className={styles.h2}>Your payment is still processing</h1>
              <p className={styles.lead}>
                If money left your account, don’t pay again. We’ll confirm your order <strong>{orderRef}</strong> as soon as Paystack tells us, usually within minutes.
              </p>
              <a className={styles.btnWa} href={help} rel="noopener noreferrer" target="_blank">Ask us on WhatsApp</a>
            </>
          )}
          {(state === "failed" || state === "mismatch" || state === "unknown") && (
            <>
              <TriangleAlert aria-hidden color="#B3261E" size={40} />
              <h1 className={styles.h2}>{state === "failed" ? "The payment didn’t go through" : "We couldn’t confirm this payment"}</h1>
              <p className={styles.lead}>
                {state === "failed"
                  ? "You haven’t been charged. Your cart is saved, so you can try again."
                  : "If you were charged, please message us with your order reference and we’ll sort it out straight away."}
              </p>
              <div className={styles.sendRow} style={{ alignSelf: "stretch" }}>
                {state === "failed" && <Link className={styles.btnWa} href="/checkout">Try again</Link>}
                <a className={styles.btnGhost} href={help} rel="noopener noreferrer" target="_blank">Message us on WhatsApp</a>
              </div>
            </>
          )}
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}

export default function PaidPage() {
  return (
    <Suspense fallback={null}>
      <Paid />
    </Suspense>
  );
}
