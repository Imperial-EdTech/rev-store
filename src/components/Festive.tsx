"use client";

import { useSale } from "@/lib/use-sale";

const BULBS = ["#E5383B", "#F3C46B", "#3FA66B", "#5BA3E8"];

/**
 * The light strand for the top strip: wider than the page, marching left in a 9 second loop, every bulb bouncing
 * in turn. The row overlays what is below it (see .rv-lights in store.css), so the bulbs are not clipped.
 * The pattern repeats every two sections, which is the distance it travels, so the loop has no jump.
 */
export function Lights({ small = false }: { small?: boolean }) {
  const w = small ? 130 : 300;
  const h = small ? 26 : 32;
  const count = small ? 12 : 10;
  return (
    <div aria-hidden className="rv-lights" style={{ height: small ? 32 : 38 }}>
      <div className="rv-lights-strand" style={{ ["--march" as string]: w * 2 }}>
        {Array.from({ length: count }, (_, i) => (
          <svg height={h} key={i} style={{ flex: "none" }} viewBox={`0 0 ${w} ${h}`} width={w}>
            <path d={`M0 2Q${w / 2} ${h - 2} ${w} 2`} fill="none" stroke="#7a4a3c" strokeWidth="1.5" />
            {(small ? [0.5] : [0.25, 0.75]).map((pos, j) => (
              <g className={`rv-bulb rv-d${(i * 2 + j) % 4}`} key={j}>
                <rect fill="#7a4a3c" height={h < 30 ? 3.5 : 4} width="3" x={w * pos - 1.5} y={h < 30 ? 11.5 : 14.2} />
                <ellipse cx={w * pos} cy={h < 30 ? 19.5 : 23.5} fill={BULBS[(i * 2 + j) % 4]} rx={h < 30 ? 3.4 : 3.8} ry={h < 30 ? 4.8 : 5.2} />
              </g>
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}

/** Small Santa cap on the top right corner of the Christmas Sale button. */
export function SantaCap() {
  return (
    <svg aria-hidden className="rv-salepill-cap" height="30" viewBox="0 0 34 30" width="34">
      <path d="M4 25C5 11 14 4 25 5C23 10 25 16 31 25Z" fill="#E8242B" />
      <rect fill="#fff" height="7" rx="3.5" width="32" x="1" y="22" />
      <circle cx="27" cy="5" fill="#fff" r="4" />
    </svg>
  );
}

/** Icicle edge along the top of the footer. */
export function Icicles({ fill }: { fill: string }) {
  return (
    <svg aria-hidden className="rv-icicles" height="22" width="100%">
      <defs>
        <pattern height="22" id="rv-ic" patternUnits="userSpaceOnUse" width="60">
          <path d="M0 0H60V4C60 14 50 20 30 20S0 14 0 4Z" fill={fill} />
        </pattern>
      </defs>
      <rect fill="url(#rv-ic)" height="22" width="100%" />
    </svg>
  );
}

/** A few slow flakes inside a hero. Hidden for people who ask for less motion (see store.css). */
export function Snow() {
  const flakes = [
    [6, 4, 11, -2], [17, 3, 14, -9], [30, 5, 9, -5], [44, 3, 13, -1],
    [58, 4, 16, -12], [70, 3, 10, -7], [82, 5, 12, -3], [92, 3, 15, -10],
  ];
  return (
    <div aria-hidden className="rv-snow">
      {flakes.map(([left, size, dur, delay], i) => (
        <span key={i} style={{ left: `${left}%`, width: size, height: size, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
      ))}
    </div>
  );
}

/** Dangling white ornament that swings gently from the top of a hero slide. */
export function Ornament({ top, bottom, lead }: { top: string; bottom: string; lead?: string }) {
  return (
    <div aria-hidden className="rv-ornament">
      <svg height="230" viewBox="0 0 108 230" width="108">
        <path d="M54 0V104" stroke="#CFCFD4" strokeWidth="2" />
        <rect fill="#CFCFD4" height="16" rx="4" width="22" x="43" y="98" />
        <circle cx="54" cy="166" fill="#FFFFFF" r="52" />
        <path d="M20 148a40 40 0 0 1 36-30" fill="none" stroke="#D4D4D9" strokeLinecap="round" strokeWidth="5" />
      </svg>
      <div className={`rv-ornament-text${lead ? " has-lead" : ""}`}>
        {lead && <em>{lead}</em>}
        <span>{top}</span>
        <small>{bottom}</small>
      </div>
    </div>
  );
}

/** Slanted gift tag for the discount on a product photo. */
export function GiftTag({ children, big = false }: { children: string; big?: boolean }) {
  const { christmas } = useSale();
  if (!christmas) return <span className="rv-pill-off">{children}</span>;
  return (
    <span className={`rv-gifttag${big ? " rv-gifttag-big" : ""}`}>
      <i className="rv-gifttag-string" />
      <span className="rv-gifttag-body">
        {children}
        <i className="rv-gifttag-hole" />
      </span>
    </span>
  );
}
