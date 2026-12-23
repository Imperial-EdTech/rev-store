"use client";

import { useEffect, useState } from "react";

/** The header and the page both ask, so the answer is shared for a minute. */
let asked: { at: number; answer: Promise<number | null> } | null = null;

function ask(): Promise<number | null> {
  if (!asked || Date.now() - asked.at > 60_000) {
    asked = {
      at: Date.now(),
      answer: fetch("/api/sale/spots", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => (typeof d?.spotsLeft === "number" ? d.spotsLeft : null))
        .catch(() => null),
    };
  }
  return asked.answer;
}

/** Free Rev Tabs left, from the server. null until it answers (or if it can't). */
export function useFreeTabsLeft(): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    ask().then((n) => alive && setLeft(n));
    return () => {
      alive = false;
    };
  }, []);
  return left;
}
