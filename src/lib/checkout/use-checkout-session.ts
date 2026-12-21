"use client";

import { useEffect, useState } from "react";
import type { CartItem } from "@/lib/cart/cart-context";
import { DELIVERY_FEE_ID } from "@/lib/orders/delivery";
import type { Buyer, OrderLine } from "@/lib/orders/schema";

/**
 * Checkout progress, kept in sessionStorage so a refresh (or coming back from
 * WhatsApp to a reloaded tab) keeps the order reference, and resubmitting
 * updates the same order instead of creating a second one. Cleared when the
 * customer confirms they've sent the order, or when the tab is closed.
 */

const STORAGE_KEY = "revstore_checkout_v1";

/** The saved order as confirmed by the server (prices recalculated there). */
export type OrderSnapshot = { ref: string; lines: OrderLine[]; total: number };

export type CheckoutState = {
  /** Identifies this checkout to the server; null until the first submit. */
  clientKey: string | null;
  buyer: Buyer;
  order: OrderSnapshot | null;
  /** True once the customer has opened WhatsApp or email to send the order. */
  opened: boolean;
};

const EMPTY: CheckoutState = {
  clientKey: null,
  buyer: { name: "", phone: "", email: "", fulfillment: "pickup", address: "", mdmConsent: false },
  order: null,
  opened: false,
};

/** A saved order is only shown again while the cart still holds exactly its items. */
function matchesCart(order: OrderSnapshot, items: CartItem[]): boolean {
  // The delivery fee is a line on the saved order but never in the cart, so it is left out of the comparison.
  const lines = order.lines.filter((l) => l.productId !== DELIVERY_FEE_ID);
  return lines.length === items.length &&
    lines.every((l) => items.some((i) => i.product.id === l.productId && i.qty === l.qty));
}

function read(items: CartItem[]): CheckoutState {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<CheckoutState> | null;
    if (!saved || typeof saved !== "object") return EMPTY;
    const order = saved.order && Array.isArray(saved.order.lines) && matchesCart(saved.order, items) ? saved.order : null;
    return {
      clientKey: typeof saved.clientKey === "string" ? saved.clientKey : null,
      buyer: { ...EMPTY.buyer, ...saved.buyer },
      order,
      opened: order !== null && saved.opened === true,
    };
  } catch {
    return EMPTY;
  }
}

/** `ready` is false until the cart and any saved progress have been loaded. */
export function useCheckoutSession(cart: { hydrated: boolean; items: CartItem[] }) {
  const [state, setState] = useState<CheckoutState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!cart.hydrated || ready) return;
    setState(read(cart.items));
    setReady(true);
  }, [cart.hydrated, cart.items, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (state === EMPTY) window.sessionStorage.removeItem(STORAGE_KEY);
      else window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Storage disabled: checkout still works, it just won't survive a refresh. */
    }
  }, [state, ready]);

  return {
    ...state,
    ready,
    update: (changes: Partial<CheckoutState>) => setState((s) => ({ ...s, ...changes })),
    setBuyer: <K extends keyof Buyer>(key: K, value: Buyer[K]) =>
      setState((s) => ({ ...s, buyer: { ...s.buyer, [key]: value } })),
    reset: () => setState(EMPTY),
  };
}
