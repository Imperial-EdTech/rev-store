"use client";

import Link from "next/link";
import { useFreeTabsLeft } from "@/lib/use-free-tabs";

/** The strip above the header: snow falls through it and settles along its bottom edge. */
export function TopStrip() {
  const tabs = useFreeTabsLeft() !== 0;
  return (
    <div className="rv-topstrip ld-strip">
      <div aria-hidden className="ld-sfall" />
      <div aria-hidden className="ld-sfall ld-sfall2" />
      <svg aria-hidden className="ld-ledge" preserveAspectRatio="none" viewBox="0 0 1440 18">
        <path
          d="M0 12C60 2 120 4 190 9S330 15 410 8S560 1 640 7S800 15 880 9S1030 2 1110 6S1260 14 1330 9S1410 5 1440 8V18H0Z"
          fill="var(--ld-ledge)"
        />
      </svg>
      <div className="rv-strip-text rv-nolights">
        <span>Rev Christmas Sale: 20% off Rev Orion and Rev Aelia</span>
        {tabs && <span className="rv-strip-gold rv-desk-only">Buy and get a free Rev tablet, first 10 people only</span>}
        <Link className="rv-strip-link rv-desk-only" href="/#deals">
          Buy now
        </Link>
      </div>
    </div>
  );
}
