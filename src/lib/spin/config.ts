import { z } from "zod";
import { CHRISTMAS_ENDS_AT } from "@/lib/sale";

/**
 * Spin and win (/spin): everything that is a decision rather than code. Shared by the page and the server.
 */

/**
 * false: /spin does not exist for visitors and nobody can win anything. The team can still play /spin/preview, which saves
 * nothing. Before setting true, run supabase/migrations/20261224000000_spin_claims.sql.
 */
export const SPIN_OPEN: boolean = false;

/** The game stops with the Christmas sale. */
export const SPIN_ENDS_AT = CHRISTMAS_ENDS_AT;

/** Free delivery and 20% off can be used until the end of this day, Lagos time. */
export const PRIZES_END_AT = Date.parse("2027-01-31T23:59:59+01:00");
export const PRIZES_END_TEXT = "31 January 2027";

/** How many Rev Tabs can be won in the whole game. The wheel stops landing on them after that. */
export const TABS_TO_WIN = 3;

export const PRIZE_IDS = ["tab", "off", "ship"] as const;
export type PrizeId = (typeof PRIZE_IDS)[number];
/** What the wheel can land on: a prize, one more spin now ("again"), or nothing until tomorrow ("none"). */
export const LANDINGS = [...PRIZE_IDS, "again", "none"] as const;
export type Landing = (typeof LANDINGS)[number];

export const PRIZES: Record<PrizeId, { name: string }> = {
  tab: { name: "a free Rev Tab" },
  off: { name: "20% off a Rev laptop" },
  ship: { name: "free delivery" },
};

/** How often each comes up, against the others. */
export const ODDS: Record<Landing, number> = { tab: 1, off: 6, ship: 6, again: 3, none: 6 };

/** The wheel, clockwise from the top. */
export const WHEEL: Landing[] = ["tab", "none", "off", "ship", "again", "off", "none", "ship"];

/** Laptops the 20% prize works on, and how much comes off one of them. */
export const PRIZE_LAPTOPS = ["orion", "aelia"];
export const PRIZE_DISCOUNT = 0.2;

/** 0803 123 4567 or +234 803 123 4567, however it is spaced. Mobile numbers only. */
const mobile = z
  .string()
  .trim()
  .max(30)
  .refine((v) => /^(234|0)?[789][01]\d{8}$/.test(v.replace(/\D/g, "")), "Enter an 11-digit mobile number, like 0801 234 5678");

export const claimSchema = z.object({ phone: mobile });

export type SpinMode = "open" | "trial" | "closed" | "ended";
export type SpinResult = { landing: Landing; claimed?: ClaimResult };
export type ClaimResult = { new: boolean; prize: PrizeId; code: string; status: SpinClaimStatus };

export type SpinClaimStatus = "held" | "claimed" | "given" | "used" | "cancelled";
/** A claim as the admin sees it. */
export type SpinClaim = {
  id: string;
  /** null: a Rev Tab won but not claimed yet. */
  phone: string | null;
  prize: PrizeId;
  code: string;
  status: SpinClaimStatus;
  statusChangedAt: string;
  orderRef: string | null;
  createdAt: string;
};
