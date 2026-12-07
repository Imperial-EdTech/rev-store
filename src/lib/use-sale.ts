"use client";

import { useEffect, useState } from "react";
import { isSaleActive, timeLeft } from "@/lib/sale";

/**
 * Live sale status for client components. `ready` is false until the browser
 * has mounted, so the server render and first client render match; show "--"
 * for the digits until then.
 */
export function useSale() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  return {
    ready: now !== null,
    /** True until the end time; also true before mount so the strip doesn't flash in. */
    active: now === null ? isSaleActive() : isSaleActive(now),
    left: timeLeft(now ?? Date.now()),
  };
}
