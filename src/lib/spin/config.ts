import { z } from "zod";
import { CHRISTMAS_ENDS_AT } from "@/lib/sale";

/**
 * Spin and win (/spin): everything that is a decision rather than code. Shared by the page and the server.
 */

/**
 * false: visitors to the live site see "Opening soon", and nobody can win anything. Previews and local copies can still be
 * played as a trial that saves nothing. Before setting true, run supabase/migrations/20261224000000_spin_claims.sql.
 */
export const SPIN_OPEN: boolean = false;

/** The game stops with the Christmas sale. */
export const SPIN_ENDS_AT = CHRISTMAS_ENDS_AT;

/** Free delivery and 20% off can be used until the end of this day, Lagos time. */
export const PRIZES_END_AT = Date.parse("2027-01-31T23:59:59+01:00");
export const PRIZES_END_TEXT = "31 January 2027";

export const PRIZE_IDS = ["d1", "d500", "d200", "off", "ship"] as const;
export type PrizeId = (typeof PRIZE_IDS)[number];
/** What the wheel can land on: a prize, or one more spin. */
export type Landing = PrizeId | "again";

/**
 * weight: how often it comes up, against the others. perDay: how many can be claimed in a day; when they are gone the
 * wheel stops landing on it. At these limits data costs at most 14 GB a day.
 */
export const PRIZES: Record<PrizeId, { name: string; big: string; small: string; data: boolean; weight: number; perDay: number | null }> = {
  d1: { name: "1 GB of data", big: "1 GB", small: "of data", data: true, weight: 1, perDay: 5 },
  d500: { name: "500 MB of data", big: "500 MB", small: "of data", data: true, weight: 3, perDay: 10 },
  d200: { name: "200 MB of data", big: "200 MB", small: "of data", data: true, weight: 6, perDay: 20 },
  off: { name: "20% off a Rev laptop", big: "20%", small: "off a laptop", data: false, weight: 2, perDay: null },
  ship: { name: "free delivery", big: "Free", small: "delivery", data: false, weight: 2, perDay: null },
};
export const AGAIN_WEIGHT = 2;

/** The wheel, clockwise from the top. */
export const WHEEL: Landing[] = ["d1", "d200", "again", "d500", "off", "d200", "d500", "ship"];

/** Laptops the 20% prize works on, and how much comes off one of them. */
export const PRIZE_LAPTOPS = ["orion", "aelia"];
export const PRIZE_DISCOUNT = 0.2;

export const NETWORKS = [
  { id: "MTN", label: "MTN" },
  { id: "Airtel", label: "Airtel" },
  { id: "Glo", label: "Glo" },
  { id: "T2", label: "T2 (9mobile)" },
] as const;

/** 0803 123 4567 or +234 803 123 4567, however it is spaced. Mobile numbers only: data is sent to it. */
const mobile = z
  .string()
  .trim()
  .max(30)
  .refine((v) => /^(234|0)?[789][01]\d{8}$/.test(v.replace(/\D/g, "")), "Enter an 11-digit mobile number, like 0801 234 5678");

export const claimSchema = z.object({ phone: mobile, network: z.enum(["MTN", "Airtel", "Glo", "T2"]).optional() });

export type SpinMode = "open" | "trial" | "soon" | "ended";
export type SpinResult = { landing: Landing; claimed?: ClaimResult };
export type ClaimResult = { new: boolean; prize: PrizeId; code: string; status: SpinClaimStatus };

export type SpinClaimStatus = "claimed" | "sent" | "used" | "cancelled";
/** A claim as the admin sees it. */
export type SpinClaim = {
  id: string;
  phone: string;
  prize: PrizeId;
  network: string | null;
  code: string;
  status: SpinClaimStatus;
  statusChangedAt: string;
  orderRef: string | null;
  createdAt: string;
};
