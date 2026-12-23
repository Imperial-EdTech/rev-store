"use client";

import { Laptop, Lock } from "lucide-react";
import { useState } from "react";
import { STREETS, BLOCKS } from "@/components/landing/map-streets";
import { whatsappLink } from "@/lib/contact";

/** The devices and places are an illustration, not live data. x and y are where they sit on the 3600 by 1400 map. */
const DEVICES = [
  { name: "Rev Orion", place: "Classroom 3", status: "Battery 82%", x: 1760, y: 700 },
  { name: "Rev Aelia", place: "Admin office", status: "Battery 64%", x: 2075, y: 560 },
  { name: "Rev Orion", place: "Staff room", status: "Last seen today", x: 1610, y: 905 },
];

const ROADS =
  "M-50 860C700 760 1200 900 1800 690S2900 620 3700 380M1380 -50C1450 380 1640 560 1760 720S1980 1060 2030 1450M2420 -50C2300 300 2180 520 1960 640";

/** Revlock: pick a device and the map glides to it; lock it and its pin turns gold. */
export function RevlockMap() {
  const [sel, setSel] = useState(0);
  const [locked, setLocked] = useState<Record<number, boolean>>({});
  return (
    <section aria-label="Revlock" className="ld-lock" id="revlock">
      <div className="ld-stage">
        <div className="ld-map" style={{ transform: `translate(${-DEVICES[sel].x}px, ${-DEVICES[sel].y}px)` }}>
          <svg aria-hidden height="1400" viewBox="0 0 3600 1400" width="3600">
            <rect fill="var(--y-land)" height="1400" width="3600" />
            <g fill="var(--y-bld)">
              {BLOCKS.map(([x, y, w, h]) => (
                <rect height={h} key={`${x}-${y}`} rx="5" transform="rotate(-7 1800 700)" width={w} x={x} y={y} />
              ))}
            </g>
            <g fill="none" stroke="var(--y-st)">
              {STREETS.map(([d, w]) => (
                <path d={d} key={d} strokeWidth={w} />
              ))}
            </g>
            <path d="M-50 1130C600 1010 1100 1190 1700 1090S2700 1150 3700 960V1500H-50Z" fill="var(--y-water)" />
            <g fill="none" strokeLinecap="round">
              <path d={ROADS} stroke="var(--y-land)" strokeWidth="34" />
              <path d={ROADS} stroke="var(--y-road)" strokeWidth="20" />
            </g>
            <g fill="var(--y-park)">
              <path d="M1480 800q90 -50 150 10t-30 100t-130 -20z" />
              <path d="M2040 420q80 -30 130 30t-60 90t-90 -50z" />
            </g>
          </svg>
          {DEVICES.map((d, i) => (
            <button
              aria-label={`Show ${d.name}, ${d.place}`}
              className="ld-pin"
              data-locked={!!locked[i]}
              data-on={sel === i}
              key={d.place}
              onClick={() => setSel(i)}
              style={{ left: d.x, top: d.y }}
              type="button"
            >
              <span className="ld-ping" />
              <span className="ld-dot">
                {locked[i] ? <Lock aria-hidden size={22} strokeWidth={2.2} /> : <Laptop aria-hidden size={22} strokeWidth={2.2} />}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="rv-wrap ld-lock-in">
        <div className="ld-lock-text">
          <h2>Know where your Rev is.</h2>
          <p>Track, lock and manage your devices with Revlock. Our team in Ikeja is a call or a WhatsApp away.</p>
          <div className="ld-btns">
            <a
              className="rv-btn rv-btn-white"
              href={whatsappLink("Hi Revrica, I would like to know how Revlock works.")}
              rel="noopener noreferrer"
              target="_blank"
            >
              See how Revlock works
            </a>
            <a
              className="rv-btn ld-ghost"
              href={whatsappLink("Hi Revrica, I have a question about RevStore.")}
              rel="noopener noreferrer"
              target="_blank"
            >
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
        <div className="ld-panel">
          <div className="ld-panel-top">
            <strong>Revlock</strong>
            <span>3 devices</span>
          </div>
          {DEVICES.map((d, i) => (
            <div className="ld-dev" data-on={sel === i} key={d.place}>
              <button aria-pressed={sel === i} className="ld-dev-main" onClick={() => setSel(i)} type="button">
                <strong>{d.name}</strong>
                <span>{d.place}</span>
                <em>{locked[i] ? "Locked" : d.status}</em>
              </button>
              <button
                aria-label={`${locked[i] ? "Unlock" : "Lock"} ${d.name}, ${d.place}`}
                className="ld-dev-lock"
                data-locked={!!locked[i]}
                onClick={() => {
                  setSel(i);
                  setLocked((l) => ({ ...l, [i]: !l[i] }));
                }}
                type="button"
              >
                {locked[i] ? "Unlock" : "Lock"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
