import { Check } from "lucide-react";
import Link from "next/link";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import styles from "../audit.module.css";

export const metadata = { title: "Audit request received | Revrica Store" };

export default function TechAuditSuccessPage() {
  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.narrow}>
        <div className={styles.doneCard}>
          <span className={styles.tick}><Check aria-hidden size={30} strokeWidth={3} /></span>
          <h1 className={styles.title}>Your audit request is in</h1>
          <p className={styles.lead}>
            Our team will review your checklist and reach out to schedule your free audit. There’s nothing else you need to do right now.
          </p>
          <Link className={styles.btnBuy} href="/">Back to the store</Link>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
