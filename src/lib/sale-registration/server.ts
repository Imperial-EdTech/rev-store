import "server-only";
import { dbFailure, getDb, notConfigured, type Result } from "@/lib/db";
import { FREE_TAB_SPOTS, SALE_ENDS_AT, isSaleActive } from "@/lib/sale";
import type { SaleRegistration, SaleRegistrationResult } from "./schema";

const SALE_ENDED = { ok: false as const, status: 410, error: "The Christmas Sale has ended." };

/**
 * Registers someone for the sale. The database hands out the position under a
 * lock, so the free tablets can never be given to more than FREE_TAB_SPOTS
 * people, and one phone number can register once.
 */
export async function registerForSale(req: SaleRegistration): Promise<Result<SaleRegistrationResult>> {
  if (!isSaleActive()) return SALE_ENDED;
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

/** Free tablets still unclaimed. */
export async function freeTabsLeft(): Promise<Result<number>> {
  const db = getDb();
  if (!db) return notConfigured;
  const { data, error } = await db.rpc("sale_spots_left", { p_free_tabs: FREE_TAB_SPOTS });
  if (error) return dbFailure("sale: spots", error, "Could not load the count.");
  return { ok: true, value: Number(data) };
}
