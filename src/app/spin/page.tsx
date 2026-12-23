import type { Metadata } from "next";
import Link from "next/link";
import { SpinGame } from "@/components/spin/SpinGame";
import { CONTACT } from "@/lib/contact";
import { PRIZES_END_TEXT } from "@/lib/spin/config";
import { spinMode } from "@/lib/spin/server";
import "@/styles/spin.css";

const title = "Spin and win this Christmas";
const description = "Free data, free delivery or 20% off a Rev laptop. One tap and the wheel decides.";
/** The picture WhatsApp and other apps show with the link. After changing it, give the file a new name: they keep the old one. */
const picture = { url: "/spin/share-1.jpg", width: 1200, height: 630, alt: "The Revrica prize wheel and a snowman in the snow" };

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Revrica", url: "/spin", images: [picture] },
  twitter: { card: "summary_large_image", title, description, images: [picture] },
  alternates: { canonical: "/spin" },
};

/** Checked again every few minutes, so the game closes by itself after the last day. */
export const revalidate = 300;

export default function SpinPage() {
  return (
    <div className="sp">
      <SpinGame mode={spinMode()} />
      <footer className="sp-foot">
        <div className="sp-in">
          <p>
            Play until 5 January 2027. One prize per phone number. Use free delivery or 20% off by {PRIZES_END_TEXT}; 20% off is for one Rev
            Orion or Rev Aelia.
          </p>
          <p>
            Powered by Revrica, {CONTACT.address}. <Link href="/privacy">Privacy policy</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
