/**
 * Which landing page the store shows.
 *
 * true:  the Christmas landing page (components/landing), where the free Rev Tab goes to the first people to BUY.
 * false: the page before it (components/home), with sale registration, exactly as it was.
 *
 * Changing this one word switches the home page, the top strip, the sale page and the cart and checkout notes together,
 * so the offer always reads the same everywhere.
 */
export const NEW_LANDING: boolean = true;

/** Paid orders placed from this moment count towards the free Rev Tabs. Lagos time. */
export const FREE_TAB_BUYERS_FROM = "2026-12-23T00:00:00+01:00";

/** What you have to buy to get one. */
export const FREE_TAB_LAPTOPS = ["orion", "aelia"];
