/**
 * Christmas sale: the one place that says when it runs and what it covers.
 *
 * The sale ends on its own. Product prices in catalog.ts are read through
 * `saleAwarePrice`, which checks the clock each time, so the server (order
 * totals) and the browser both stop applying the discount after SALE_ENDS_AT
 * with no redeploy. After the end, `isSaleActive()` is false and the UI hides
 * the strip, countdown, badges and gold accents.
 */

/** Tuesday 22 December 2026, 23:59:59 in Lagos (WAT, UTC+1). */
export const SALE_ENDS_AT = Date.parse("2026-12-22T23:59:59+01:00");

/**
 * The Christmas look (cap on the logo, lights, snow, gift tags, flip counters)
 * stays on past the sale and switches itself off after New Year.
 */
export const CHRISTMAS_ENDS_AT = Date.parse("2027-01-01T00:00:00+01:00");

export function isChristmas(now: number = Date.now()): boolean {
  return now < CHRISTMAS_ENDS_AT;
}

/** Share taken off sale products. */
export const SALE_DISCOUNT = 0.2;

/** How many people get the free Rev Tab. */
export const FREE_TAB_SPOTS = 10;

export function isSaleActive(now: number = Date.now()): boolean {
  return now <= SALE_ENDS_AT;
}

/** Regular price now, or the sale price while the sale runs. */
export function saleAwarePrice(regular: number, now: number = Date.now()): number {
  return isSaleActive(now) ? Math.round(regular * (1 - SALE_DISCOUNT)) : regular;
}

/** Days, hours, minutes and seconds left, all zero once the sale has ended. */
export function timeLeft(now: number = Date.now()) {
  const left = Math.max(0, SALE_ENDS_AT - now);
  return {
    days: Math.floor(left / 86_400_000),
    hours: Math.floor(left / 3_600_000) % 24,
    mins: Math.floor(left / 60_000) % 60,
    secs: Math.floor(left / 1000) % 60,
  };
}
