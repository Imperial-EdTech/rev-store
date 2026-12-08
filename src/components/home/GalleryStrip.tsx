"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GALLERY_VIDEOS, videoThumb, videoUrl } from "@/lib/gallery";

/** Rev Gallery strip: one big video in the middle, the others dimmed beside it. Hidden until there are videos. */
export function GalleryStrip() {
  const videos = GALLERY_VIDEOS.slice(0, 8);
  const [c, setC] = useState(0);
  // Hovering a side video (with a mouse) turns it into the middle one. A short pause first, so sweeping the
  // pointer across the row does not spin through every video.
  const hoverTimer = useRef<number>(0);
  const lockUntil = useRef(0);
  const hoverTo = (i: number) => {
    window.clearTimeout(hoverTimer.current);
    if (Date.now() < lockUntil.current) return;
    hoverTimer.current = window.setTimeout(() => {
      setC(i);
      // The next video slides under the pointer as this one turns; ignore that until the turn has settled.
      lockUntil.current = Date.now() + 1000;
    }, 160);
  };
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  if (videos.length === 0) return null;
  const n = videos.length;
  const posOf = (i: number) => {
    let d = (i - c + n) % n;
    if (d > n / 2) d -= n;
    return Math.abs(d) <= 2 ? String(d) : "far";
  };
  return (
    <section className="rv-band-white" aria-label="Rev Gallery">
      <div className="rv-wrap">
        <h2 className="rv-h2" style={{ fontFamily: "Sora, sans-serif", margin: 0 }}>Rev Gallery</h2>
        <p className="rv-muted" style={{ margin: "6px 0 0" }}>Rev in classrooms, offices and homes.</p>
      </div>
      <div className="rv-vstrip">
        {videos.map((v, i) => {
          const pos = posOf(i);
          const centre = pos === "0";
          const Tag = centre ? "a" : "button";
          return (
            <Tag
              aria-label={centre ? `Watch ${v.title} on YouTube` : `Show ${v.title}`}
              className="rv-vitem"
              data-pos={pos}
              key={v.id}
              {...(centre
                ? { href: videoUrl(v), rel: "noopener noreferrer", target: "_blank", onMouseEnter: () => window.clearTimeout(hoverTimer.current) }
                : {
                    onClick: () => setC(i),
                    onMouseEnter: () => pos !== "far" && matchMedia("(hover: hover)").matches && hoverTo(i),
                    onMouseLeave: () => window.clearTimeout(hoverTimer.current),
                    type: "button" as const,
                  })}
              style={{ background: `center/cover url(${videoThumb(v)})` }}
              tabIndex={pos === "far" ? -1 : 0}
            >
              <span className="rv-play">
                <Play aria-hidden fill="currentColor" size={centre ? 30 : 20} />
              </span>
            </Tag>
          );
        })}
        <button aria-label="Previous video" className="rv-vnav" onClick={() => setC((c - 1 + n) % n)} style={{ left: 16 }} type="button">
          <ChevronLeft aria-hidden size={22} />
        </button>
        <button aria-label="Next video" className="rv-vnav" onClick={() => setC((c + 1) % n)} style={{ right: 16 }} type="button">
          <ChevronRight aria-hidden size={22} />
        </button>
        <p className="rv-vtitle">{videos[c].title}</p>
      </div>
      <div style={{ textAlign: "center" }}>
        <Link className="rv-link" href="/gallery">
          See all videos and photos →
        </Link>
      </div>
    </section>
  );
}
