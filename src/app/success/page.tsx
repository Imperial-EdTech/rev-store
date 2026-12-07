import { Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { whatsappLink } from "@/lib/contact";
import styles from "./success.module.css";

export const metadata = { title: "You're on the list | Revrica Store" };

/** Confirmation after joining the early-access waitlist. */
const STEPS = [
  "We review what you’re interested in.",
  "When it’s available, we contact you on WhatsApp or email.",
];

export default function SuccessPage() {
  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.main}>
        <div className={styles.card}>
          <span className={styles.tick}><Check aria-hidden size={30} strokeWidth={3} /></span>
          <h1 className={styles.title}>You’re on the list</h1>
          <p className={styles.lead}>
            Thanks for registering your interest. We’ll be in touch as soon as what you picked is available, and we’ll only contact you about that.
          </p>

          <div className={styles.next}>
            <h2>What happens next</h2>
            <ul>
              {STEPS.map((s) => <li key={s}><Check aria-hidden size={16} /> {s}</li>)}
            </ul>
          </div>

          <div className={styles.actions}>
            <Link className={styles.btnBuy} href="/products">Browse the shop</Link>
            <a className={styles.btnGhost} href={whatsappLink("Hello, I just joined the early-access list.")} rel="noopener noreferrer" target="_blank">
              <MessageCircle aria-hidden size={18} /> Chat with us on WhatsApp
            </a>
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
