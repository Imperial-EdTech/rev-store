import "server-only";
import { dbFailure, getDb, notConfigured, type Result } from "@/lib/db";
import { FREE_TAB_BUYERS_FROM, FREE_TAB_LAPTOPS, NEW_LANDING } from "@/lib/landing";
import { FREE_TAB_SPOTS, SALE_ENDS_AT, isSaleActive } from "@/lib/sale";
import { PAID_ORDER_STATUSES } from "@/lib/statuses";
import type { SaleRegistration, SaleRegistrationResult } from "./schema";

const SALE_ENDED = { ok: false as const, status: 410, error: "The Christmas Sale has ended." };

/**
 * Registers someone for the sale. The database hands out the position under a
 * lock, so the free tablets can never be given to more than FREE_TAB_SPOTS
 * people, and one phone number can register once.
 */
export async function registerForSale(req: SaleRegistration): Promise<Result<SaleRegistrationResult>> {
  if (!isSaleActive()) return SALE_ENDED;
  if (NEW_LANDING) return { ok: false, status: 410, error: "You no longer need to register. Just buy: the first 10 people to buy get a free Rev Tab." };
  const db = getDb();
  if (!db) return notConfigured;
  const { data, error } = await db.rpc("register_for_sale", {
    p: {
      full_name: req.fullName,
      phone: req.phone,
      email: req.email,
      buyer_type: req.buyerType,
      state: req.state,
      laptop: req.laptop,
      free_tabs: FREE_TAB_SPOTS,
      ends_at: new Date(SALE_ENDS_AT).toISOString(),
    },
  });
  if (error) return dbFailure("sale: register", error, "Could not save your registration. Please try again.");
  return {
    ok: true,
    value: { ref: data.ref, position: data.position, winsTab: data.wins_tab, spotsLeft: data.spots_left },
  };
}

/**
 * Free tablets still unclaimed. With the new landing page they go to the first people to buy: everyone with a paid order
 * for a sale laptop counts once, however many they bought. People who were promised one by registering earlier keep theirs.
 */
export async function freeTabsLeft(): Promise<Result<number>> {
  const db = getDb();
  if (!db) return notConfigured;
  if (NEW_LANDING) {
    const [winners, buyers] = await Promise.all([
      db.from("sale_registrations").select("phone").eq("wins_tab", true).neq("status", "withdrawn"),
      db
        .from("orders")
        .select("customer_phone, order_items!inner(product_id)")
        .in("status", PAID_ORDER_STATUSES)
        .gte("placed_at", FREE_TAB_BUYERS_FROM)
        .in("order_items.product_id", FREE_TAB_LAPTOPS)
        .order("placed_at")
        .limit(200),
    ]);
    const error = winners.error ?? buyers.error;
    if (error) return dbFailure("sale: free tablets", error, "Could not load the count.");
    // Orders keep the phone number as typed, so compare the last ten digits.
    const person = (phone: string) => phone.replace(/\D/g, "").slice(-10);
    const taken = new Set([...(winners.data ?? []).map((w) => person(w.phone)), ...(buyers.data ?? []).map((b) => person(b.customer_phone))]);
    return { ok: true, value: Math.max(0, FREE_TAB_SPOTS - taken.size) };
  }
  const { data, error } = await db.rpc("sale_spots_left", { p_free_tabs: FREE_TAB_SPOTS });
  if (error) return dbFailure("sale: spots", error, "Could not load the count.");
  return { ok: true, value: Number(data) };
}
