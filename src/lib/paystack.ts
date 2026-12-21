import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getOrderByRef } from "@/lib/orders/server";
import { setStatus } from "@/lib/admin/status";

/**
 * Paystack card, transfer and USSD payments.
 *
 * Flow: checkout saves the order, /api/paystack/initialize asks Paystack for a payment page for exactly that
 * order's total, the customer pays there, and the order is marked paid by whichever of the webhook or the
 * return-page check arrives first. Both go through `settle`, which re-checks everything with Paystack's own
 * records, so a customer can't mark an order paid by visiting a URL.
 *
 * Needs PAYSTACK_SECRET_KEY (sk_test_… while testing, sk_live_… when live).
 */

const API = "https://api.paystack.co";

export function paystackEnabled(): boolean {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

function secret(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return key;
}

/** The order reference is the part before the dot; each payment attempt gets its own suffix. */
export function orderRefFromReference(reference: string): string {
  return reference.split(".")[0] ?? reference;
}

export function newReference(orderRef: string): string {
  return `${orderRef}.${Math.random().toString(36).slice(2, 8)}`;
}

type PaystackResponse<T> = { status: boolean; message: string; data: T };

async function call<T>(path: string, init?: RequestInit): Promise<PaystackResponse<T>> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${secret()}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as PaystackResponse<T> | null;
  if (!body) throw new Error(`Paystack ${path}: HTTP ${res.status}, unreadable reply`);
  return body;
}

export async function initializeTransaction(args: { email: string; amountNaira: number; reference: string; callbackUrl: string; orderRef: string }) {
  return call<{ authorization_url: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: args.email,
      amount: Math.round(args.amountNaira * 100), // Paystack counts in kobo.
      currency: "NGN",
      reference: args.reference,
      callback_url: args.callbackUrl,
      metadata: { order_ref: args.orderRef },
    }),
  });
}

type Verified = { status: string; reference: string; amount: number; currency: string };

export async function verifyTransaction(reference: string) {
  return call<Verified>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** True if the request really came from Paystack (HMAC-SHA512 of the raw body, keyed with the secret key). */
export function validSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = createHmac("sha512", secret()).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type Settled = "paid" | "pending" | "failed" | "mismatch" | "unknown";

/**
 * Asks Paystack what happened to this payment and, only if it succeeded for the full amount, marks the order paid.
 * Safe to call any number of times: an order that is already paid is left alone.
 */
export async function settle(reference: string): Promise<{ state: Settled; orderRef: string }> {
  const orderRef = orderRefFromReference(reference);
  const order = await getOrderByRef(orderRef);
  if (!order.ok) return { state: "unknown", orderRef };

  const verified = await verifyTransaction(reference);
  if (!verified.status) return { state: "unknown", orderRef };
  const tx = verified.data;

  if (tx.status !== "success") return { state: tx.status === "failed" || tx.status === "abandoned" ? "failed" : "pending", orderRef };

  if (tx.currency !== "NGN" || tx.amount !== Math.round(order.value.total * 100)) {
    console.error(`paystack: amount mismatch for ${orderRef}: paid ${tx.amount} ${tx.currency}, expected ${Math.round(order.value.total * 100)} NGN`);
    return { state: "mismatch", orderRef };
  }

  if (order.value.status === "awaiting_payment") {
    const updated = await setStatus("order", order.value.id, "paid", "paystack");
    if (!updated.ok) console.error(`paystack: could not mark ${orderRef} paid: ${updated.error}`);
  }
  return { state: "paid", orderRef };
}
