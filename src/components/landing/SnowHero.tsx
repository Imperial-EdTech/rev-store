"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { snowScene, type SnowScene } from "@/components/landing/snow-scene";
import { useTheme } from "@/components/theme";
import { formatNaira, getProduct } from "@/lib/catalog";

export function SnowHero({ freeTab }: { freeTab: boolean }) {
  const root = useRef<HTMLElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const rays = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const scene = useRef<SnowScene | null>(null);
  const night = useTheme().theme === "dark";

  useEffect(() => {
    // <html> already has the right theme from the boot script, before React knows it.
    const dark = document.documentElement.dataset.theme === "dark";
    scene.current = snowScene({
      root: root.current!,
      back: back.current!,
      front: front.current!,
      img: img.current!,
      rays: rays.current!,
      night: dark,
    });
    return () => scene.current?.stop();
  }, []);
  useEffect(() => scene.current?.night(night), [night]);

  return (
    <section aria-label="Christmas sale" className="ld-hero" ref={root}>
      <canvas aria-hidden ref={back} />
      <div aria-hidden className="ld-hero-rays" ref={rays} />
      {/* eslint-disable-next-line @next/next/no-img-element -- the scene sizes and moves this image itself */}
      <img
        alt="Rev Orion laptop, open, sitting in the snow"
        className="ld-hero-laptop"
        fetchPriority="high"
        ref={img}
        src="/design/hero-orion.webp"
      />
      <canvas aria-hidden ref={front} style={{ touchAction: "pan-y" }} />
      <div className="ld-hero-text">
        <h1>Buy or gift a Rev laptop this Christmas</h1>
        <p>
          20% off the Rev Orion 12″ and Rev Aelia 14″, now from <strong>{formatNaira(getProduct("orion")!.price!)}</strong>.
        </p>
        <div className="ld-hero-links">
          <a className="rv-btn rv-btn-white" href="#deals">
            Shop the sale
          </a>
          {freeTab && <a href="#free-tab">First 10 to buy get a free Rev Tab</a>}
        </div>
      </div>
      <button className="ld-hero-replay" onClick={() => scene.current?.play()} type="button">
        <RotateCcw aria-hidden size={16} strokeWidth={2.4} />
        Play again
      </button>
    </section>
  );
}
