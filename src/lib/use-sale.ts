"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { isChristmas, isSaleActive, timeLeft } from "@/lib/sale";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Live sale and season status for client components. `ready` is false until
 * the browser has mounted, so the server render and first client render match;
 * show "--" for the digits until then. `tickMs` is how often it re-checks
 * (the flip counter asks for 1000).
 */
export function useSale(tickMs = 30_000) {
  const [now, setNow] = useState<number | null>(null);
  // Pages are prerendered, so before mount the server and the browser must agree
  // on one answer: "in season". The real clock replaces it before the first paint.
  useIsoLayoutEffect(() => {
    setNow(Date.now());
  }, []);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);
  return {
    ready: now !== null,
    /** True until the end time; also true before mount (see above). */
    active: now === null ? true : isSaleActive(now),
    /** The Christmas look: stays on until New Year, after the sale itself has ended. */
    christmas: now === null ? true : isChristmas(now),
    left: timeLeft(now ?? Date.now()),
  };
}
