import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";
import { PRIZES_END_TEXT, type SpinMode } from "@/lib/spin/config";
import { SpinGame } from "./SpinGame";
import "@/styles/spin.css";

const title = "Spin and win this Christmas";
const description = "A free Rev Tab, free delivery or 20% off a Rev laptop. One tap and the wheel decides.";
/** The picture WhatsApp and other apps show with the link. After changing it, give the file a new name: they keep the old one. */
const picture = { url: "/spin/share-2.jpg", width: 1200, height: 630, alt: "The Revrica prize wheel and a snowman in the snow" };

export const spinMetadata = (url: string): Metadata => ({
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Revrica", url, images: [picture] },
  twitter: { card: "summary_large_image", title, description, images: [picture] },
  alternates: { canonical: url },
});

/** The game page, shared by /spin and the team's /spin/preview. */
export function SpinPage({ mode }: { mode: SpinMode }) {
  return (
    <div className="sp">
      <SpinGame mode={mode} />
      <footer className="sp-foot">
        <div className="sp-in">
          <p>
            Play until 5 January 2027. One prize per phone number, while stocks last. Use free delivery or 20% off by {PRIZES_END_TEXT}; 20%
            off is for one Rev Orion or Rev Aelia.
          </p>
          <p>
            Powered by Revrica, {CONTACT.address}. <Link href="/privacy">Privacy policy</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
