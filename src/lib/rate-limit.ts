import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

/**
 * Rate limits for the public endpoints, per visitor IP address.
 *
 *   const limited = await rateLimit(request, "login");
 *   if (limited) return limited;
 *
 * Counts live in the database (hit_rate_limit), so they hold across server
 * instances. If that isn't available (migration not run yet, database down),
 * each instance counts in memory instead: weaker, but never unlimited.
 *
 * Limits allow for many people sharing one address (a school, a mobile
 * network), so they stop floods rather than busy classrooms.
 */
const RULES = {
  login: { limit: 10, windowSeconds: 15 * 60 },
  order: { limit: 30, windowSeconds: 60 * 60 },
  payment: { limit: 40, windowSeconds: 60 * 60 },
  lead: { limit: 20, windowSeconds: 60 * 60 },
  saleRegistration: { limit: 15, windowSeconds: 60 * 60 },
  spin: { limit: 60, windowSeconds: 60 * 60 },
  spinClaim: { limit: 40, windowSeconds: 60 * 60 },
  nomination: { limit: 40, windowSeconds: 60 * 60 },
  techAudit: { limit: 20, windowSeconds: 60 * 60 },
  post: { limit: 10, windowSeconds: 10 * 60 },
  comment: { limit: 30, windowSeconds: 10 * 60 },
  like: { limit: 120, windowSeconds: 10 * 60 },
} as const;

export type RateLimitRule = keyof typeof RULES;

/**
 * The visitor's address as reported by the host. Vercel sets these headers
 * itself; behind any other proxy, make sure it overwrites them.
 */
function clientAddress(request: Request): string {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** Addresses are only ever stored scrambled. */
function keyFor(rule: RateLimitRule, request: Request): string {
  const hash = createHash("sha256")
    .update(`${process.env.AUTH_SESSION_SECRET ?? ""}:${clientAddress(request)}`)
    .digest("hex")
    .slice(0, 32);
  return `${rule}:${hash}`;
}

const memory = new Map<string, { hits: number; expiresAt: number }>();
const MEMORY_MAX_KEYS = 10_000;

function hitMemory(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  if (memory.size >= MEMORY_MAX_KEYS) {
    for (const [k, v] of memory) if (v.expiresAt <= now) memory.delete(k);
    if (memory.size >= MEMORY_MAX_KEYS) memory.clear();
  }
  const entry = memory.get(key);
  if (!entry || entry.expiresAt <= now) {
    memory.set(key, { hits: 1, expiresAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= limit;
}

let warned = false;

async function isAllowed(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const db = getDb();
  if (db) {
    const { data, error } = await db.rpc("hit_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
    if (!error) return data === true;
    if (!warned) {
      warned = true;
      console.warn("rate limit: using in-memory counts; the database check failed:", error.message);
    }
  }
  return hitMemory(key, limit, windowSeconds);
}

/** A 429 response if this visitor has made too many requests of this kind, otherwise null. */
export async function rateLimit(request: Request, rule: RateLimitRule): Promise<NextResponse | null> {
  const { limit, windowSeconds } = RULES[rule];
  if (await isAllowed(keyFor(rule, request), limit, windowSeconds)) return null;
  const minutes = Math.ceil(windowSeconds / 60);
  return NextResponse.json(
    { error: `Too many attempts. Please wait up to ${minutes} minutes and try again.` },
    { status: 429, headers: { "Retry-After": String(windowSeconds) } },
  );
}
