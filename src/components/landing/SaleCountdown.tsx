"use client";

import { useEffect, useRef, useState } from "react";
import { useSale } from "@/lib/use-sale";

/** One digit. A new number drops in from the top while the old one falls out. */
function Digit({ value }: { value: string }) {
  const last = useRef(value);
  const [old, setOld] = useState("");
  useEffect(() => {
    if (last.current === value) return;
    setOld(last.current === "-" ? "" : last.current);
    last.current = value;
  }, [value]);
  return (
    <span className={`ld-d${old ? " go" : ""}`}>
      <em key={value}>{value}</em>
      <i key={`old-${value}`}>{old}</i>
    </span>
  );
}

const PINES = [
  [600, 252, 1, "#14513b"],
  [682, 264, 0.72, "#12482f"],
  [1330, 252, 1.05, "#14513b"],
] as const;

export function SaleCountdown() {
  const { ready, left } = useSale(1000);
  const units: [string, number][] = [
    ["days", left.days],
    ["hours", left.hours],
    ["minutes", left.mins],
    ["seconds", left.secs],
  ];
  return (
    <div className="rv-wrap">
      <section aria-label="Christmas sale countdown" className="ld-sale">
        <svg aria-hidden className="ld-land" preserveAspectRatio="xMidYMax slice" viewBox="0 0 1376 300">
          {PINES.map(([x, y, s, fill]) => (
            <path
              d="M0 -120L26 -74H14L40 -36H24L54 6H-54L-24 -36H-40L-14 -74H-26Z"
              fill={fill}
              key={x}
              transform={`translate(${x} ${y}) scale(${s})`}
            />
          ))}
          <path d="M0 236C200 190 420 246 700 218S1180 196 1376 232V300H0Z" fill="#b9d2cb" />
          <path d="M0 262C240 226 480 272 760 244S1200 232 1376 258V300H0Z" fill="#fff" />
        </svg>
        <div aria-hidden className="ld-flakes" />
        <div className="ld-count">
          <div>
            <h2>Christmas sale ends in</h2>
            <p>20% off Rev Orion and Rev Aelia until Tuesday, 5 January 2027.</p>
          </div>
          <div className="ld-us" role="timer">
            {units.map(([label, n]) => (
              <div className="ld-u" key={label}>
                <svg aria-hidden className="ld-cap" preserveAspectRatio="none" viewBox="0 0 160 44">
                  <path
                    d="M3 24C2 9 16 3 32 7C44 -1 66 -1 78 6C92 -1 118 0 128 7C146 3 159 10 157 25C156 34 146 34 144 27C141 21 134 23 133 31C132 41 120 41 119 31C118 24 108 23 104 27C99 33 90 31 88 26C82 20 74 23 72 32C71 44 58 44 57 32C56 24 47 23 43 28C39 35 30 33 28 27C24 22 19 24 17 30C14 36 4 34 3 24Z"
                    fill="#fff"
                  />
                  <path d="M10 13C40 6 116 5 150 14" fill="none" opacity=".6" stroke="#dbe6ea" strokeLinecap="round" strokeWidth="2.4" />
                </svg>
                <div className="ld-n">
                  {(ready ? String(n).padStart(2, "0") : "--").split("").map((d, i) => (
                    <Digit key={i} value={d} />
                  ))}
                </div>
                <span className="ld-l">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
