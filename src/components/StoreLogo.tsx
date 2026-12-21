"use client";

import { Poppins } from "next/font/google";
import Link from "next/link";
import { useId } from "react";
import { useSale } from "@/lib/use-sale";

const poppins = Poppins({ subsets: ["latin"], weight: ["700", "800"] });

const R_PATH =
  "M178 172H400C450 172 478 215 478 262C478 318 440 358 395 372L490 470H352L300 392H262V455C262 466 252 475 240 475H200C187 475 178 466 178 455V225C160 225 150 212 150 198C150 183 162 172 178 172Z";

/**
 * The Rev mark: a black R (white in dark mode) with a gold cart, drawn
 * straight on the page with no card. `cap` adds the Christmas cap, which is a
 * separate layer so it comes off after 5 January.
 */
export function RevMark({ cap = false, width = 60 }: { cap?: boolean; width?: number }) {
  const uid = useId().replace(/:/g, "");
  const grad = `rvC${uid}`;
  const hat = `rvH${uid}`;
  const fur = `rvF${uid}`;
  const viewBox = cap ? "20 30 480 455" : "140 160 360 325";
  const ratio = cap ? 455 / 480 : 325 / 360;
  return (
    <svg aria-hidden className="rv-mark" height={Math.round(width * ratio)} viewBox={viewBox} width={width}>
      <defs>
        <linearGradient id={grad} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFD670" />
          <stop offset=".35" stopColor="#F6CC6E" />
          <stop offset=".65" stopColor="#F3C46B" />
          <stop offset="1" stopColor="#E5B055" />
        </linearGradient>
        <linearGradient id={hat} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#E8242B" />
          <stop offset="1" stopColor="#B8141C" />
        </linearGradient>
        <radialGradient cx=".4" cy=".35" id={fur} r=".75">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#E6E3E3" />
        </radialGradient>
      </defs>
      <path className="rv-mark-r" d={R_PATH} />
      <g className="rv-cart-light">
        <g fill="none" stroke={`url(#${grad})`} strokeLinecap="round" strokeLinejoin="round" strokeWidth="10">
          <path d="M225 232H245L283 322H380L406 250H250" />
          <path d="M268 272H398M278 297H388" strokeWidth="9" />
        </g>
        <circle cx="287" cy="357" fill={`url(#${grad})`} r="16" />
        <circle cx="352" cy="357" fill={`url(#${grad})`} r="16" />
      </g>
      <g className="rv-cart-dark">
        <g fill="none" stroke="#0A0A0B" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10">
          <path d="M225 232H245L283 322H380L406 250H250" />
          <path d="M268 272H398M278 297H388" strokeWidth="9" />
        </g>
        <circle cx="287" cy="357" fill="#0A0A0B" r="16" />
        <circle cx="352" cy="357" fill="#0A0A0B" r="16" />
      </g>
      {cap && (
        <g transform="translate(150 172) scale(1.136 1.087) translate(-760 -195)">
          <path d="M700 262C690 170 740 88 815 80C872 76 912 112 930 150L760 290Z" fill={`url(#${hat})`} />
          <path d="M725 250C745 195 860 150 962 138C988 160 980 195 955 218C905 252 800 292 745 288C722 284 714 268 725 250Z" fill={`url(#${fur})`} />
          <circle cx="702" cy="288" fill={`url(#${fur})`} r="44" />
        </g>
      )}
    </svg>
  );
}

/** Header and footer logo: mark, "Revrica" and "STORE". The cap shows until 5 January. */
export function StoreLogo({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  const { christmas } = useSale();
  return (
    <Link aria-label="Revrica Store home" className={`rv-logo${onDark ? " rv-logo-ondark" : ""}`} href="/">
      <RevMark cap={christmas} width={compact ? 40 : 60} />
      <span className="rv-logo-word" style={{ fontFamily: poppins.style.fontFamily, fontSize: compact ? 20 : 26 }}>
        Revrica
      </span>
      <span className="rv-logo-store" style={{ fontSize: compact ? 10 : 12 }}>
        STORE
      </span>
    </Link>
  );
}
