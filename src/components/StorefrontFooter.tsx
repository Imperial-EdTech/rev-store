"use client";

import { Instagram, MessageCircle, Youtube } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icicles } from "@/components/Festive";
import { StoreLogo } from "@/components/StoreLogo";
import { CONTACT, whatsappLink } from "@/lib/contact";
import { SOCIAL as SOCIAL_LINKS } from "@/lib/gallery";
import { useSale } from "@/lib/use-sale";

const COLUMNS: { heading: string; links: [string, string][] }[] = [
  {
    heading: "Shop",
    links: [
      ["Laptops", "/products?category=laptops"],
      ["Tablets", "/products?category=tablets"],
      ["Mini PCs", "/products?category=mini-pcs"],
      ["All-in-Ones", "/products?category=all-in-ones"],
      ["Interactive boards", "/products?category=boards"],
    ],
  },
  {
    heading: "More from Rev",
    links: [
      ["Gallery and videos", "/gallery"],
      ["RevLearn", "/revlearn"],
      ["School tech audit", "/tech-audit"],
      ["Nominate a teacher", "/nominate-a-teacher"],
    ],
  },
];

/** "Get deal updates": sends the visitor to the waitlist form with their email and number filled in. */
function Newsletter({ christmas }: { christmas: boolean }) {
  const [error, setError] = useState("");
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    if (!email && !phone) {
      setError("Enter your email or WhatsApp number.");
      return;
    }
    const q = new URLSearchParams();
    if (email) q.set("email", email);
    if (phone) q.set("phone", phone);
    window.location.href = `/early-access?${q.toString()}`;
  }
  return (
    <section className="rv-news">
      <div className="rv-wrap rv-news-inner">
        <div style={{ maxWidth: 520 }}>
          <h2 style={{ fontFamily: "Sora, sans-serif" }}>{christmas ? "Get Christmas deal updates" : "Get new offers first"}</h2>
          <p>{christmas ? "New offers and free Rev Tab news, by email or WhatsApp. No spam." : "New devices and offers, by email or WhatsApp. No spam."}</p>
          {error && (
            <p role="alert" style={{ color: "#F3C46B", fontWeight: 700 }}>
              {error}
            </p>
          )}
        </div>
        <form onSubmit={onSubmit}>
          <input aria-label="Email address" name="email" placeholder="Email address" type="email" />
          <input aria-label="WhatsApp number" inputMode="tel" name="phone" placeholder="WhatsApp number" type="tel" />
          <button className="rv-btn rv-btn-gold" type="submit">
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}

const SOCIAL: { label: string; href: string; icon: typeof MessageCircle }[] = [
  ...(SOCIAL_LINKS.instagramUrl ? [{ label: "Instagram", href: SOCIAL_LINKS.instagramUrl, icon: Instagram }] : []),
  ...(SOCIAL_LINKS.youtubeChannelUrl ? [{ label: "YouTube", href: SOCIAL_LINKS.youtubeChannelUrl, icon: Youtube }] : []),
  { label: "WhatsApp", href: whatsappLink("Hi Revrica, I have a question about RevStore."), icon: MessageCircle },
];
// Facebook and X are added here once those accounts are confirmed.

/** Shared storefront footer: newsletter band, icicle edge in the Christmas season, four columns and a bottom bar. */
export function StorefrontFooter() {
  const { christmas } = useSale();
  return (
    <>
      <Newsletter christmas={christmas} />
      <footer className="rv-footer">
        {christmas && <Icicles fill="var(--icicle)" />}
        <div className="rv-wrap rv-footer-cols">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <StoreLogo onDark />
            <p style={{ lineHeight: 1.6, maxWidth: 300, margin: 0 }}>
              Laptops, tablets, mini PCs and boards for schools, offices and homes. Powered by ImperialEdtech.
            </p>
            {christmas && <p style={{ color: "#F3C46B", fontWeight: 700, margin: 0 }}>Merry Christmas from the Rev team</p>}
          </div>
          {COLUMNS.map((col) => (
            <nav aria-label={col.heading} key={col.heading}>
              <strong>{col.heading}</strong>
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
            <strong>Contact</strong>
            <ul>
              <li>
                <a href={`tel:+${CONTACT.phoneE164}`}>{CONTACT.phone}</a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.supportEmail}`}>{CONTACT.supportEmail}</a>
              </li>
              <li style={{ lineHeight: 1.6 }}>{CONTACT.address}</li>
            </ul>
          </div>
        </div>
        <div className="rv-footer-bottom">
          <div className="rv-wrap">
            <div className="rv-social-links">
              <strong style={{ color: "#fff", marginRight: 6 }}>Follow Rev</strong>
              {SOCIAL.map(({ label, href, icon: Icon }) => (
                <a aria-label={label} href={href} key={label} rel="noopener noreferrer" target="_blank">
                  <Icon aria-hidden size={20} strokeWidth={1.9} />
                </a>
              ))}
            </div>
            <span>© 2026 Revrica Store · Powered by ImperialEdtech</span>
            <span style={{ display: "flex", gap: 20 }}>
              <Link href="/privacy">Privacy policy</Link>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
