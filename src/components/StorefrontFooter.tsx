import Link from "next/link";
import { CONTACT, whatsappLink } from "@/lib/contact";
import styles from "./StorefrontFooter.module.css";

const COLUMNS: { heading: string; links: [string, string][] }[] = [
  {
    heading: "Shop",
    links: [
      ["Laptops", "/products?category=laptops"],
      ["Tablets", "/products?category=tablets"],
      ["Mini PCs", "/products?category=mini-pcs"],
      ["All-in-Ones", "/products?category=all-in-ones"],
    ],
  },
  {
    heading: "More from Rev",
    links: [
      ["RevLearn", "/revlearn"],
      ["School tech audit", "/tech-audit"],
      ["Nominate a teacher", "/nominate-a-teacher"],
      ["Privacy policy", "/privacy"],
    ],
  },
];

/** Shared storefront footer: deep maroon, four columns. */
export function StorefrontFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div>
          <strong className={styles.wordmark}>
            R<span style={{ color: "#FF6B1A" }}>e</span>v Store
          </strong>
          <p>Powered by ImperialEdtech</p>
        </div>
        {COLUMNS.map((col) => (
          <nav aria-label={col.heading} key={col.heading}>
            <strong className={styles.heading}>{col.heading}</strong>
            <ul>
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <strong className={styles.heading}>Contact</strong>
          <ul>
            <li>
              <a href={`tel:+${CONTACT.phoneE164}`}>{CONTACT.phone}</a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.supportEmail}`}>{CONTACT.supportEmail}</a>
            </li>
            <li>
              <a href={whatsappLink("Hi Revrica, I have a question about RevStore.")}>Chat on WhatsApp</a>
            </li>
            <li>{CONTACT.address}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
