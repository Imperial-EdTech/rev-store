import "server-only";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { dbFailure, getDb, notConfigured, type Result } from "@/lib/db";
import { DELIVERY_FEE_ID } from "@/lib/orders/delivery";
import type { OrderLine } from "@/lib/orders/schema";
import { isSaleActive } from "@/lib/sale";
import {
  AGAIN_WEIGHT, PRIZES, PRIZES_END_AT, PRIZE_DISCOUNT, PRIZE_IDS, PRIZE_LAPTOPS, SPIN_ENDS_AT, SPIN_OPEN,
  type ClaimResult, type Landing, type PrizeId, type SpinClaim, type SpinClaimStatus, type SpinMode,
} from "./config";

/**
 * Spin and win, server side. The prize is picked here and handed to the browser in a signed cookie, so it can't be
 * chosen or changed there, and spinning again on the same device brings back the same prize.
 */

export function spinMode(now = Date.now()): SpinMode {
  if (now >= SPIN_ENDS_AT) return "ended";
  if (SPIN_OPEN) return "open";
  return process.env.VERCEL_ENV === "production" ? "soon" : "trial";
}

// ─── The signed cookie ────────────────────────────────────────

export const SPIN_COOKIE = "rv-spin";
/** One device's spin. `claimed` is set once a phone number has been given. */
export type Spin = { id: string; landing: Landing; claimed?: ClaimResult };

function sign(body: string): string | null {
  const secret = process.env.AUTH_SESSION_SECRET;
  return secret ? createHmac("sha256", secret).update(`spin:${body}`).digest("base64url") : null;
}

export function sealSpin(spin: Spin): string | null {
  const body = Buffer.from(JSON.stringify(spin)).toString("base64url");
  const mac = sign(body);
  return mac && `${body}.${mac}`;
}

export function readSpin(request: Request): Spin | null {
  const raw = request.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${SPIN_COOKIE}=([^;]+)`))?.[1];
  const [body, mac] = raw?.split(".") ?? [];
  const good = body && sign(body);
  if (!good || !mac || mac.length !== good.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return null;
  return JSON.parse(Buffer.from(body, "base64url").toString()) as Spin;
}

// ─── Picking and claiming ─────────────────────────────────────

/** Midnight in Lagos (UTC+1 all year). */
const startOfDay = () => new Date(Math.floor((Date.now() + 3_600_000) / 86_400_000) * 86_400_000 - 3_600_000).toISOString();

/** Picks where the wheel lands. Prizes that have run out today are left out, and nobody gets "spin again" twice. */
export async function pickLanding(mode: SpinMode, again: boolean): Promise<Result<Landing>> {
  const today: Partial<Record<PrizeId, number>> = {};
  if (mode === "open") {
    const db = getDb();
    if (!db) return notConfigured;
    const { data, error } = await db.from("spin_claims").select("prize").gte("created_at", startOfDay()).limit(1000);
    if (error) return dbFailure("spin: today", error, "The wheel isn't ready. Please try again in a moment.");
    for (const { prize } of data as { prize: PrizeId }[]) today[prize] = (today[prize] ?? 0) + 1;
  }
  const options: [Landing, number][] = PRIZE_IDS.filter((p) => (today[p] ?? 0) < (PRIZES[p].perDay ?? Infinity)).map((p) => [p, PRIZES[p].weight]);
  if (!again) options.push(["again", AGAIN_WEIGHT]);
  let at = randomInt(options.reduce((sum, [, w]) => sum + w, 0));
  for (const [landing, weight] of options) if ((at -= weight) < 0) return { ok: true, value: landing };
  return { ok: true, value: options[0][0] };
}

export const newSpin = (landing: Landing): Spin => ({ id: randomUUID(), landing });

export async function claimPrize(spin: Spin, phone: string, network: string | undefined): Promise<Result<ClaimResult>> {
  const db = getDb();
  if (!db) return notConfigured;
  const { data, error } = await db.rpc("claim_spin_prize", { p: { spin_id: spin.id, phone, prize: spin.landing, network: network ?? null } });
  if (error) return dbFailure("spin: claim", error, "We couldn't save your prize. Please try again.");
  return { ok: true, value: data as ClaimResult };
}

// ─── Using a prize at checkout ────────────────────────────────

/**
 * Takes the buyer's prize, if they have one this cart can use, and returns the order lines with it applied. While the
 * Christmas sale runs, laptops are already 20% off, so that prize is kept for later rather than spent.
 */
export async function applySpinPrize(lines: OrderLine[], phone: string, clientKey: string): Promise<OrderLine[]> {
  const db = getDb();
  if (!SPIN_OPEN || !db) return lines;
  const laptop = isSaleActive() ? undefined : lines.filter((l) => PRIZE_LAPTOPS.includes(l.productId)).sort((a, b) => b.unitPrice - a.unitPrice)[0];
  const usable: PrizeId[] = [];
  if (Date.now() <= PRIZES_END_AT) {
    if (laptop) usable.push("off");
    if (lines.some((l) => l.productId === DELIVERY_FEE_ID)) usable.push("ship");
  }
  const { data: prize, error } = await db.rpc("reserve_spin_prize", { p_phone: phone, p_key: clientKey, p_prizes: usable });
  if (error) {
    // Never lose an order over a prize; the team can still see the claim and put it right.
    console.error("spin: reserve", error);
    return lines;
  }
  if (prize === "ship") {
    return lines.map((l) => (l.productId === DELIVERY_FEE_ID ? { ...l, name: "Delivery (free, Spin and win prize)", unitPrice: 0, lineTotal: 0 } : l));
  }
  if (prize === "off" && laptop) {
    const unitPrice = Math.round(laptop.unitPrice * (1 - PRIZE_DISCOUNT));
    const won = { ...laptop, name: `${laptop.name} (20% off, Spin and win prize)`, qty: 1, unitPrice, lineTotal: unitPrice };
    // The prize is for one laptop, so any others stay at the full price on their own line.
    return lines.flatMap((l) => {
      if (l !== laptop) return [l];
      if (l.qty === 1) return [won];
      return [{ ...won, productId: `${l.productId}-prize` }, { ...l, qty: l.qty - 1, lineTotal: l.unitPrice * (l.qty - 1) }];
    });
  }
  return lines;
}

// ─── Admin ────────────────────────────────────────────────────

type Row = {
  id: string; phone: string; prize: PrizeId; network: string | null; code: string; status: SpinClaimStatus;
  status_changed_at: string; order_key: string | null; created_at: string;
};

async function toClaims(rows: Row[]): Promise<SpinClaim[]> {
  const keys = rows.flatMap((r) => (r.order_key ? [r.order_key] : []));
  const refs = new Map<string, string>();
  if (keys.length) {
    const { data } = await getDb()!.from("orders").select("client_key, ref").in("client_key", keys);
    for (const o of data ?? []) refs.set(o.client_key, o.ref);
  }
  return rows.map((r) => ({
    id: r.id, phone: r.phone, prize: r.prize, network: r.network, code: r.code, status: r.status,
    statusChangedAt: r.status_changed_at, orderRef: (r.order_key && refs.get(r.order_key)) || null, createdAt: r.created_at,
  }));
}

export async function listClaims(): Promise<Result<SpinClaim[]>> {
  const db = getDb();
  if (!db) return notConfigured;
  const { data, error } = await db.from("spin_claims").select("*").order("created_at", { ascending: false }).limit(1000);
  if (error) return dbFailure("spin: list", error, "Could not load the claims.");
  return { ok: true, value: await toClaims(data as Row[]) };
}

/** Setting a prize back to "claimed" makes it usable again, for example after an order was cancelled. */
export async function setClaimStatus(id: string, status: SpinClaimStatus): Promise<Result<SpinClaim>> {
  const db = getDb();
  if (!db) return notConfigured;
  const change = { status, status_changed_at: new Date().toISOString(), ...(status === "claimed" ? { order_key: null } : {}) };
  const { data, error } = await db.from("spin_claims").update(change).eq("id", id).select("*").maybeSingle();
  if (error) return dbFailure("spin: status", error, "Could not update the claim.");
  if (!data) return { ok: false, status: 404, error: "Claim not found." };
  return { ok: true, value: (await toClaims([data as Row]))[0] };
}
