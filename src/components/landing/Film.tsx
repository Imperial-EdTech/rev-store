"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** When the "Shop now" button is on screen in the film, in seconds. */
const SHOP_FROM = 22.6;
const POSTER = "/promo/give-a-rev-wide-poster.jpg";

/**
 * The Christmas film. It starts by itself when half of it is on screen and pauses when it leaves. Browsers only allow
 * that with the sound off, so there is a sound button. It stays paused if the visitor paused it, and never starts by
 * itself for people who asked for less motion. Nothing is downloaded until it is about to play; phones get a small copy.
 */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(true);

  const [shop, setShop] = useState(false);

  const start = () => {
    const v = video.current!;
    if (!v.src) v.src = matchMedia("(max-width: 900px)").matches ? "/promo/give-a-rev-wide-small.mp4" : "/promo/give-a-rev-wide.mp4";
    v.play().catch(() => {});
  };

  useEffect(() => {
    const v = video.current!;
    v.muted = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!stopped.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) start();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (v.paused) start();
    else v.pause();
  };

  return (
    <section aria-label="Give a Rev this Christmas" className="rv-section rv-wrap ld-film">
      <div className="ld-film-head">
        <h2 className="rv-h2">Give a Rev this Christmas</h2>
        <p className="rv-muted">Made for the learners and teachers you are buying for.</p>
      </div>
      <div className="ld-screen">
        <Image alt="" aria-hidden className="ld-amb" height={720} src={POSTER} width={1280} />
        <div className="ld-frame">
          <video
            loop
            muted
            onClick={toggle}
            onPause={() => setPaused(true)}
            onPlay={() => setPaused(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onTimeUpdate={(e) => setShop(e.currentTarget.currentTime >= SHOP_FROM)}
            playsInline
            poster={POSTER}
            preload="none"
            ref={video}
          />
          {shop && <Link aria-label="Shop now" className="ld-film-shop" href="/products?category=laptops" />}
          <div className="ld-ctl">
            <button aria-label={paused ? "Play" : "Pause"} onClick={toggle} type="button">
              {paused ? <Play aria-hidden fill="currentColor" size={20} /> : <Pause aria-hidden fill="currentColor" size={20} />}
            </button>
            <button
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              onClick={() => (video.current!.muted = !video.current!.muted)}
              type="button"
            >
              {muted ? <VolumeX aria-hidden size={22} /> : <Volume2 aria-hidden size={22} />}
            </button>
          </div>
        </div>
        <svg aria-hidden className="ld-drift" preserveAspectRatio="none" viewBox="0 0 1120 70">
          <path
            d="M8 58C-6 40 30 30 70 34C120 8 210 14 262 26C330 2 430 4 500 22C560 8 640 10 690 26C760 6 880 0 950 24C1010 14 1090 24 1112 44C1122 60 1102 64 1090 56C1070 48 1054 66 1036 58C1000 46 960 60 920 52C870 44 850 64 800 56C740 46 700 60 640 52C590 46 560 66 510 56C450 44 400 60 340 52C300 46 270 66 220 56C170 46 130 60 90 52C60 48 40 70 8 58Z"
            fill="var(--y-snow)"
          />
        </svg>
      </div>
    </section>
  );
}
