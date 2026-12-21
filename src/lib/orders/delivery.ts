/**
 * Delivery fee, added to every order that is delivered rather than picked up.
 * Shared by the checkout page (so the customer sees it) and the server (which
 * is the one that really adds it, so the browser can't change it).
 */
export const DELIVERY_FEE = 3000;

/** Saved on the order as its own line, so the stored total includes it and the admin sees it. */
export const DELIVERY_FEE_ID = "delivery-fee";
