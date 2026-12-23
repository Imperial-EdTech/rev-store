import { Camera } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import { SOCIAL } from "@/lib/gallery";

/** Prints on the line: how far each one tilts and hangs. The middle one is the visitor's. Swap in customer photos here. */
const PRINTS = [
  { src: "/design/tile-laptops.jpg", tilt: -4, drop: 6 },
  { src: "/design/tile-mini-pcs.jpg", tilt: 3, drop: 40 },
  { src: null, tilt: -1.5, drop: 54 },
  { src: "/design/tile-all-in-ones.jpg", tilt: -3, drop: 40 },
  { src: "/design/mini-pc-photo.jpg", tilt: 4, drop: 6 },
];

/** "Share your Rev": links to the Revrica Instagram. Hidden until the account link is set in lib/gallery.ts. */
export function ShareLine() {
  const url = SOCIAL.instagramUrl;
  if (!url) return null;
  return (
    <section aria-label="Share your Rev" className="ld-share">
      <div className="rv-wrap ld-share-head">
        <div>
          <h2 className="rv-h2">Share your Rev</h2>
          <p className="rv-muted">Post a photo with your Rev and tag {SOCIAL.instagramHandle} for a chance to be featured.</p>
        </div>
        <a className="rv-btn" href={url} rel="noopener noreferrer" target="_blank">
          Follow on Instagram
        </a>
      </div>
      <div className="ld-line">
        <div className="ld-prints">
          <svg aria-hidden className="ld-rope" preserveAspectRatio="none" viewBox="0 0 1440 90">
            <path d="M-10 4Q720 118 1450 4" fill="none" stroke="#c9252d" strokeWidth="7" vectorEffect="non-scaling-stroke" />
          </svg>
          {PRINTS.map(({ src, tilt, drop }) => (
            <a
              aria-label={src ? "Revrica on Instagram" : "Post your photo on Instagram"}
              className="ld-print"
              href={url}
              key={src ?? "yours"}
              rel="noopener noreferrer"
              style={{ "--r": `${tilt}deg`, "--y": `${drop}px` } as CSSProperties}
              target="_blank"
            >
              <span className="ld-peg" />
              {src ? (
                <Image alt="" height={400} src={src} width={400} />
              ) : (
                <span className="ld-yours">
                  <Camera aria-hidden size={46} />
                  <b>Your photo here</b>
                </span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
