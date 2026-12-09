"use client";

import { Minimize2, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Phones get the tall cut, desktop and tablets in landscape get the wide one.
const CUTS = {
  tall: { src: "/promo/give-a-rev.mp4", poster: "/promo/give-a-rev-poster.jpg" },
  wide: { src: "/promo/give-a-rev-wide.mp4", poster: "/promo/give-a-rev-wide-poster.jpg" }
};
const KEY = "rv-promo-dismissed";
const HIDE_DAYS = 7;

type Mode = "off" | "popup" | "dock";

/**
 * Christmas film. First visit: pops up in the middle and starts playing (muted, as browsers require).
 * Minimise and it keeps playing in a small player in the corner; tap it to bring it back; X closes it for a week.
 * Visitors who prefer reduced motion get the dock only, paused, and nothing autoplays.
 */
export function PromoVideo() {
  const [mode, setMode] = useState<Mode>("off");
  const [muted, setMuted] = useState(true);
  const [wide, setWide] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try {
      const t = Number(localStorage.getItem(KEY) || 0);
      if (t && Date.now() - t < HIDE_DAYS * 864e5) return;
    } catch {}
    setWide(matchMedia("(min-width: 800px) and (orientation: landscape)").matches);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A short beat so the page is seen first, then the film opens.
    const id = window.setTimeout(() => setMode(calm ? "dock" : "popup"), 1200);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || mode === "off") return;
    if (mode === "dock" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, [mode]);

  useEffect(() => {
    if (mode !== "popup") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMode("dock");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  if (mode === "off") return null;

  const close = () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch {}
    setMode("off");
  };
  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const popup = mode === "popup";
  const cut = wide ? CUTS.wide : CUTS.tall;

  return (
    <>
      {popup && <div aria-hidden className="rv-promo-scrim" onClick={() => setMode("dock")} />}
      <div
        aria-label="Give a Rev this Christmas"
        aria-modal={popup || undefined}
        className={`rv-promo ${popup ? "rv-promo-open" : "rv-promo-dock"}${wide ? " rv-promo-wide" : ""}`}
        role={popup ? "dialog" : "complementary"}
      >
        <video
          loop
          muted
          playsInline
          poster={cut.poster}
          preload="auto"
          key={cut.src}
          ref={ref}
          src={cut.src}
          onClick={() => !popup && setMode("popup")}
        />
        <div className="rv-promo-bar">
          {popup ? (
            <button aria-label="Minimise video" onClick={() => setMode("dock")} type="button"><Minimize2 aria-hidden size={18} /></button>
          ) : null}
          <button aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={toggleSound} type="button">
            {muted ? <VolumeX aria-hidden size={18} /> : <Volume2 aria-hidden size={18} />}
          </button>
          <button aria-label="Close video" onClick={close} type="button"><X aria-hidden size={18} /></button>
        </div>
        {popup && (
          <Link className="rv-btn rv-promo-cta" href="/sale" onClick={() => setMode("dock")}>
            Shop Rev laptops
          </Link>
        )}
        {!popup && <span className="rv-promo-hint">Tap to enlarge</span>}
      </div>
    </>
  );
}
