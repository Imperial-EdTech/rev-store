"use client";

import Link from "next/link";
import { RevricaLogo } from "@/components/brand";
import { CONTACT, whatsappLink } from "@/lib/contact";

const MAROON = "#4a0e10";

const FOOTER_LINKS = {
  "Shop": [
    ["All Products",  "/products"],
    ["Laptops",       "/products?category=laptops"],
    ["Tablets",       "/products?category=tablets"],
    ["All-in-Ones",   "/products?category=all-in-ones"],
    ["Mini PCs",      "/products?category=mini-pcs"],
  ],
  "Schools & Teachers": [
    ["School Orders",       "/apply/school"],
    ["Free Tech Audit",     "/tech-audit"],
    ["Nominate a Teacher",  "/nominate-a-teacher"],
    ["Join the Waitlist",   "/early-access"],
  ],
  "Customer Service": [
    ["Chat on WhatsApp",  whatsappLink("Hi Revrica, I have a question about RevStore.")],
    ["Email Support",     `mailto:${CONTACT.supportEmail}`],
    ["Privacy Policy",    "/privacy"],
  ],
};

/**
 * Shared storefront footer — matches the homepage design exactly.
 *
 * Layout:
 *   1. White main body   — brand column (logo · phone · address) + link columns
 *   2. Light grey bottom bar — copyright
 */
export function StorefrontFooter() {
  return (
    <footer style={{ fontFamily: "'Plus Jakarta Sans','Inter Variable',ui-sans-serif,system-ui" }}>

      {/* ── Main body ── */}
      <div style={{ background: "#fff", padding: "48px 20px 36px", borderTop: "1px solid #ebebeb" }}>
        <div
          style={{ maxWidth: 1240, margin: "0 auto" }}
          className="sf-footer-cols"
        >
          {/* Column 1 — brand */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <RevricaLogo variant="light" />
            </div>

            {/* Phone */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 18 }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%",
                background: "#f0f0f0", display: "flex",
                alignItems: "center", justifyContent: "center",
                flexShrink: 0, marginTop: 2,
              }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                  stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.12 1.18 2 2 0 012.1 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
                </svg>
              </div>
              <div>
                <p style={{ fontSize: 12, color: "#9ca3af", margin: "0 0 3px" }}>Got questions? Call us!</p>
                <p style={{ fontSize: 15, fontWeight: 700, color: MAROON, margin: 0, lineHeight: 1.4 }}>
                  <a href={`tel:+${CONTACT.phoneE164}`} style={{ color: "inherit", textDecoration: "none" }}>{CONTACT.phone}</a>
                </p>
              </div>
            </div>

            {/* Address */}
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: "#111", margin: "0 0 4px" }}>Contact info</p>
              <p style={{ fontSize: 13, color: "#6b7280", margin: 0, lineHeight: 1.7 }}>{CONTACT.address}</p>
              <p style={{ fontSize: 13, color: "#6b7280", margin: 0, lineHeight: 1.7 }}>
                <a href={`mailto:${CONTACT.supportEmail}`} style={{ color: "inherit", textDecoration: "none" }}>{CONTACT.supportEmail}</a>
              </p>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <p style={{
                fontSize: 13, fontWeight: 800, color: "#111",
                letterSpacing: "0.06em", textTransform: "uppercase",
                margin: "0 0 18px",
              }}>
                {heading}
              </p>
              {links.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  style={{ display: "block", fontSize: 13.5, color: "#6b7280", textDecoration: "none", marginBottom: 12, transition: "color 0.15s" }}
                  onMouseEnter={e => (e.currentTarget.style.color = MAROON)}
                  onMouseLeave={e => (e.currentTarget.style.color = "#6b7280")}
                >
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ background: "#f5f5f5", padding: "14px 20px" }}>
        <div style={{
          maxWidth: 1240, margin: "0 auto",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: 10,
        }}>
          <p style={{ fontSize: 12.5, color: "#9ca3af", margin: 0 }}>
            © {new Date().getFullYear()} RevStore by Revrica — All rights reserved
          </p>
        </div>
      </div>

      {/* Responsive grid */}
      <style>{`
        .sf-footer-cols {
          display: grid;
          grid-template-columns: 1.7fr 1fr 1fr 1fr;
          gap: 40px;
        }
        @media (max-width: 1024px) { .sf-footer-cols { grid-template-columns: 1.4fr 1fr 1fr !important; } }
        @media (max-width: 768px)  { .sf-footer-cols { grid-template-columns: 1fr 1fr !important; } }
        @media (max-width: 480px)  { .sf-footer-cols { grid-template-columns: 1fr !important; } }
      `}</style>
    </footer>
  );
}