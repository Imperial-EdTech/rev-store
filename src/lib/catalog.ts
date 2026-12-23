/**
 * RevStore product catalogue: the single source of truth for products.
 *
 * Sources: "Imperial EdTech – Product Catalogue", August 2026, plus the Rev
 * own-brand devices (see the Rev section below).
 * The shop, product pages, cart and checkout all read from here. The cart
 * stores only product ids and quantities and looks prices up in this file,
 * so a price change here is picked up everywhere, including in saved carts.
 */

import { isSaleActive, saleAwarePrice } from "@/lib/sale";

export type StockStatus = "in_stock" | "on_request" | "out_of_stock";

export type CategoryId = "laptops" | "tablets" | "mini-pcs" | "all-in-ones" | "boards";

export type Spec = { label: string; value: string };

export type Product = {
  /** URL-safe, stable id. Used in /products/[id] and in saved carts; never rename. */
  id: string;
  /** Model name as printed in the catalogue. */
  name: string;
  /** Colour or configuration shown under the name, e.g. "Silver", "i5 configuration". */
  variant?: string;
  category: CategoryId;
  /** Unit price in naira. null = no listed price: sold in bulk on request (MOQ applies). */
  price: number | null;
  /** Regular price, shown struck through when the current price is an offer. */
  compareAtPrice?: number;
  stock: StockStatus;
  /** Path under /public, or null when no photo exists yet. */
  image: string | null;
  specs: Spec[];
  /** Short spec line for cards; falls back to processor, memory, storage. */
  summary?: string;
  /** One-line pitch shown on cards. */
  blurb?: string;
  /** Chips for cards and the product page, when the specs don't produce good ones. */
  chips?: string[];
  /** Longer line under the name on the product page. */
  lede?: string;
  /** "Made for…" block on the product page. */
  story?: { title: string; text: string };
  /** Extra photos for the product page thumbnails (first = main). */
  gallery?: string[];
};

export const CATEGORIES: { id: CategoryId; label: string; singular: string }[] = [
  { id: "laptops", label: "Laptops", singular: "Laptop" },
  { id: "tablets", label: "Tablets", singular: "Tablet" },
  { id: "mini-pcs", label: "Mini PCs", singular: "Mini PC" },
  { id: "all-in-ones", label: "All-in-Ones", singular: "All-in-One" },
  { id: "boards", label: "Interactive boards", singular: "Interactive board" },
];

const IMG = (file: string) => `/devices/catalog/${file}.webp`;

const CATALOGUE: readonly Product[] = [
  // ── Rev devices (own brand) ────────────────────────────────
  // Laptop and tablet specs: previous product pages and programme material.
  {
    id: "orion",
    lede: "Compact and light, for teachers who move between classrooms. Windows 11 Home and a charger in the box.",
    story: { title: "Made for teachers on the move", text: "The Orion is the smallest Rev laptop. It fits in a bag between lessons and runs everyday school work: documents, lesson slides, video calls and the web." },
    gallery: ["/design/hero-orion.webp", "/design/orion-card.webp"],
    name: "Rev Orion 12″",
    blurb: "Compact and light, for teachers who move between classrooms.",
    category: "laptops",
    price: 350_000,
    stock: "in_stock",
    image: "/devices/rev_orion_laptop.png",
    summary: "Intel Celeron N4020, 4GB RAM, 128GB eMMC, Windows 11",
    specs: [
      { label: "Display", value: "11.6″ HD LCD (1366 × 768)" },
      { label: "Processor", value: "Intel® Celeron N4020 (up to 2.8GHz)" },
      { label: "Memory", value: "4GB LPDDR4 (on-board)" },
      { label: "Storage", value: "128GB eMMC + 1× M.2 2280 SATA SSD slot" },
      { label: "Webcam", value: "2MP FHD" },
      { label: "Battery", value: "29.6Wh, up to 8 hours" },
      { label: "Operating system", value: "Windows 11 Home 64-bit" },
      { label: "Wi-Fi", value: "Intel® Dual Band 802.11ac" },
      { label: "Bluetooth", value: "4.2" },
      { label: "Ports", value: "2× USB 3.2 Gen 1, 1× USB-C, mini HDMI, combo audio, MicroSD" },
      { label: "Keyboard", value: "Splash-resistant (ML-810 certified), choice of language" },
      { label: "Weight", value: "0.98 kg" },
      { label: "Certifications", value: "ML-810, RoHS, Energy Star, Windows 11 compatible" },
    ],
  },
  {
    id: "aelia",
    name: "Rev Aelia 14″",
    blurb: "More screen for administrators and senior staff.",
    category: "laptops",
    price: 400_000,
    stock: "in_stock",
    image: "/devices/rev_orion_laptop.png", // Same photo as the Orion until an Aelia photo exists.
    summary: "Intel Celeron N4020, 4GB RAM, 128GB eMMC, Windows 11",
    specs: [
      { label: "Display", value: "14.0″ HD LCD (1366 × 768)" },
      { label: "Processor", value: "Intel® Celeron N4020 (up to 2.8GHz)" },
      { label: "Memory", value: "4GB LPDDR4 (on-board)" },
      { label: "Storage", value: "128GB eMMC + 1× M.2 2280 SATA SSD slot" },
      { label: "Webcam", value: "2MP FHD" },
      { label: "Battery", value: "29.6Wh, up to 8 hours" },
      { label: "Operating system", value: "Windows 11 Home 64-bit" },
      { label: "Wi-Fi", value: "Intel® Dual Band 802.11ac" },
      { label: "Bluetooth", value: "4.2" },
      { label: "Ports", value: "2× USB 3.2 Gen 1, 1× USB-C, mini HDMI, combo audio, MicroSD" },
      { label: "Keyboard", value: "Splash-resistant (ML-810 certified), choice of language" },
      { label: "Weight", value: "1.3 kg" },
      { label: "Certifications", value: "ML-810, RoHS, Energy Star, Windows 11 compatible" },
    ],
  },
  {
    id: "tab",
    name: "Rev Tab 10″",
    category: "tablets",
    price: null,
    stock: "on_request",
    image: "/design/rev-tab-back.webp",
    summary: "Quad-core ARM, 3GB RAM, 32GB storage, Android 13",
    specs: [
      { label: "Display", value: "10.1″ IPS LCD (1280 × 800)" },
      { label: "Processor", value: "Quad-core ARM Cortex-A55 (1.8GHz)" },
      { label: "Memory", value: "3GB" },
      { label: "Storage", value: "32GB + MicroSD up to 256GB" },
      { label: "Battery", value: "5,000mAh, up to 10 hours" },
      { label: "Operating system", value: "Android 13 + Google Play Store" },
      { label: "Camera", value: "5MP rear + 2MP front" },
      { label: "Connectivity", value: "Wi-Fi 802.11 b/g/n + Bluetooth 5.0" },
      { label: "Ports", value: "USB-C charging, 3.5mm audio, MicroSD" },
      { label: "Weight", value: "480 g" },
      { label: "Warranty", value: "2 years, local support" },
    ],
  },
  {
    id: "tab-4g",
    name: "Rev Tab 4G 10″",
    category: "tablets",
    price: null,
    stock: "on_request",
    image: "/design/rev-tab-back.webp",
    summary: "Octa-core ARM, 4GB RAM, 64GB storage, 4G LTE, Android 13",
    specs: [
      { label: "Display", value: "10.1″ IPS FHD (1920 × 1200)" },
      { label: "Processor", value: "Octa-core ARM Cortex-A55 (2.0GHz)" },
      { label: "Memory", value: "4GB" },
      { label: "Storage", value: "64GB + MicroSD up to 256GB" },
      { label: "Battery", value: "6,000mAh, up to 12 hours" },
      { label: "Operating system", value: "Android 13 + Google Play Store" },
      { label: "Camera", value: "8MP rear (autofocus) + 5MP front (FHD video)" },
      { label: "Connectivity", value: "4G LTE + Wi-Fi 6 + Bluetooth 5.0, dual nano SIM" },
      { label: "Ports", value: "USB-C, 3.5mm audio, MicroSD, SIM tray" },
      { label: "Weight", value: "510 g" },
      { label: "Warranty", value: "2 years, local support" },
    ],
  },

  // ── Laptops (Imperial EdTech catalogue, Aug 2026) ─────────
  // Sold on request: prices are deliberately not stored here, because
  // everything in this file is downloaded by every visitor's browser.
  // Current prices are in the Imperial EdTech catalogue PDF.
  {
    id: "pr5-14r5",
    name: "Rev Nova",
    blurb: "Reliable everyday computing for classrooms and admin teams.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-nova.webp",
    specs: [
      { label: "Model code", value: "PR5-14R5" },
      { label: "Processor", value: "AMD Ryzen 5 5500U with Radeon Graphics" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "512 GB SSD" },
      { label: "Graphics", value: "Radeon Graphics (Integrated)" },
      { label: "Display", value: "14″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "dn21c-140p3-cs-n02",
    name: "Rev Helia",
    blurb: "Slim and efficient, built for mobile and field teams.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-helia.webp",
    specs: [
      { label: "Model code", value: "DN21C-140P3-CS-N02" },
      { label: "Processor", value: "Intel Core i5-120U" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "256 GB SSD" },
      { label: "Graphics", value: "Intel UHD Graphics" },
      { label: "Display", value: "14″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "madigi-ne14b",
    name: "Rev Pheonix",
    blurb: "Balanced everyday laptop for students and staff.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-pheonix.webp",
    specs: [
      { label: "Model code", value: "MADIGI-NE14B" },
      { label: "Processor", value: "12th Gen Intel Core i5-1235U" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "256 GB SSD" },
      { label: "Graphics", value: "Intel UHD Graphics" },
      { label: "Display", value: "14″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "cn-spark-7cjgi6l",
    name: "Rev Portia",
    blurb: "Wide 15″ display with mouse and mouse pad included.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-portia.webp",
    specs: [
      { label: "Model code", value: "CN-SPARK 7CJGI6L" },
      { label: "Processor", value: "AMD Ryzen 7 4700U with Radeon Graphics" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "128 GB SSD" },
      { label: "Graphics", value: "Radeon Graphics (Integrated)" },
      { label: "Display", value: "15″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger, mouse, mouse pad" },
    ],
  },
  {
    id: "dn79c-140m-csr02",
    name: "Rev Astra",
    blurb: "A step up for demanding office work.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-astra.webp",
    specs: [
      { label: "Model code", value: "DN79C-140M-CSR02" },
      { label: "Processor", value: "Intel Core i5-13420H" },
      { label: "Memory", value: "16 GB" },
      { label: "Storage", value: "512 GB SSD" },
      { label: "Graphics", value: "Intel UHD Graphics" },
      { label: "Display", value: "14″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "madigi-nv16b",
    name: "Rev Vulcan",
    blurb: "The flagship, with 1 TB of storage.",
    category: "laptops",
    price: null,
    stock: "on_request",
    image: "/design/rev-vulcan.webp",
    specs: [
      { label: "Model code", value: "MADIGI-NV16B" },
      { label: "Processor", value: "AMD Ryzen 9 270" },
      { label: "Memory", value: "16 GB" },
      { label: "Storage", value: "1 TB SSD" },
      { label: "Graphics", value: "Radeon 780M Graphics" },
      { label: "Display", value: "15.6″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },

  // ── Mini PCs ───────────────────────────────────────────────
  {
    id: "db19c-i5",
    gallery: ["/design/tile-mini-pcs.jpg", "/design/mini-pc-photo.jpg", "/design/mini-pc-cutout.webp", "/design/mini-pc-side.webp"],
    lede: "Compact desktop power for shared labs and offices. Choose the i5 or i3 configuration.",
    story: { title: "Full desktop performance, minimal footprint", text: "The DB19C sits on a desk or behind a screen and runs shared labs, offices and everyday workstation tasks. Order one, or a full lab, with a bulk quote." },
    name: "Rev DB19C",
    variant: "i5 configuration",
    category: "mini-pcs",
    price: null,
    stock: "on_request",
    image: IMG("db19c-i5"),
    specs: [
      { label: "Processor", value: "Intel Core i5-12450H" },
      { label: "Memory", value: "16 GB" },
      { label: "Storage", value: "512 GB SSD" },
      { label: "Graphics", value: "Intel UHD Graphics" },
      { label: "Operating system", value: "Windows 11 Pro" },
    ],
  },
  {
    id: "db19c-i3",
    lede: "Compact desktop power for shared labs and offices. Choose the i5 or i3 configuration.",
    story: { title: "Full desktop performance, minimal footprint", text: "The DB19C sits on a desk or behind a screen and runs shared labs, offices and everyday workstation tasks. Order one, or a full lab, with a bulk quote." },
    gallery: ["/design/tile-mini-pcs.jpg", "/design/mini-pc-photo.jpg", "/design/mini-pc-cutout.webp", "/design/mini-pc-side.webp"],
    name: "Rev DB19C",
    variant: "i3 configuration",
    category: "mini-pcs",
    price: null,
    stock: "on_request",
    image: IMG("db19c-i3"),
    specs: [
      { label: "Processor", value: "Intel Core i3-1215U" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "256 GB SSD" },
      { label: "Graphics", value: "Intel UHD Graphics" },
      { label: "Operating system", value: "Windows 11 Pro" },
    ],
  },

  // ── All-in-One desktops ────────────────────────────────────
  {
    id: "sh4-2731",
    gallery: ["/design/tile-all-in-ones.jpg", "/design/aio-front.webp", "/design/aio-desk.webp"],
    lede: "A big 27″ screen with the computer built in. Great for admin desks, offices and classrooms. Three configurations are available.",
    story: { title: "One screen, one cable, no clutter", text: "The computer is built into the display, so a desk needs only the all-in-one and a power cable. Order one, or a full office or lab, with a bulk quote." },
    name: "Rev IND2731",
    variant: "27″ all-in-one",
    category: "all-in-ones",
    price: null,
    stock: "on_request",
    image: IMG("sh4-2731"),
    specs: [
      { label: "Model code", value: "SH4-2731" },
      { label: "Processor", value: "Intel Core i3-14100, 3.5 GHz" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "256 GB SSD" },
      { label: "Graphics", value: "Integrated Graphics" },
      { label: "Display", value: "27″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "aio-238-celeron",
    lede: "A big 27″ screen with the computer built in. Great for admin desks, offices and classrooms. Three configurations are available.",
    story: { title: "One screen, one cable, no clutter", text: "The computer is built into the display, so a desk needs only the all-in-one and a power cable. Order one, or a full office or lab, with a bulk quote." },
    gallery: ["/design/tile-all-in-ones.jpg", "/design/aio-front.webp", "/design/aio-desk.webp"],
    name: "Rev IND6900",
    variant: "Celeron configuration",
    category: "all-in-ones",
    price: null,
    stock: "on_request",
    image: null, // Catalogue: "Photo available on request"
    specs: [
      { label: "Model code", value: "All-in-One 23.8″ (Celeron)" },
      { label: "Processor", value: "Intel Celeron G6900T" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "256 GB SSD" },
      { label: "Graphics", value: "Integrated Graphics" },
      { label: "Display", value: "23.8″ FHD" },
      { label: "Operating system", value: "Windows 11 Pro" },
      { label: "In the box", value: "Charger" },
    ],
  },
  {
    id: "desktop-rinvaad",
    lede: "A big 27″ screen with the computer built in. Great for admin desks, offices and classrooms. Three configurations are available.",
    story: { title: "One screen, one cable, no clutter", text: "The computer is built into the display, so a desk needs only the all-in-one and a power cable. Order one, or a full office or lab, with a bulk quote." },
    gallery: ["/design/tile-all-in-ones.jpg", "/design/aio-front.webp", "/design/aio-desk.webp"],
    name: "Rev CN100",
    variant: "23.8″ all-in-one",
    category: "all-in-ones",
    price: null,
    stock: "on_request",
    image: IMG("desktop-rinvaad"),
    specs: [
      { label: "Model code", value: "DESKTOP-RINVAAD" },
      { label: "Processor", value: "Intel Core i5-10400, 2.9 GHz" },
      { label: "Memory", value: "8 GB" },
      { label: "Storage", value: "512 GB SSD" },
      { label: "Graphics", value: "Integrated Graphics" },
      { label: "Display", value: "23.8″ FHD" },
      { label: "Operating system", value: "Windows 10 Pro" },
      { label: "In the box", value: "Charger, keyboard, mouse, mouse pad" },
    ],
  },
  {
    id: "te-1100-pro",
    name: "Rev TE-1100 PRO",
    blurb: "A 4K touch board for classrooms and meeting rooms.",
    lede: "A 4K touch board for classrooms and meeting rooms. Choose 65″, 75″ or 86″. Includes a pen and wall-mounting brackets.",
    story: { title: "Teach, present and write on one screen", text: "A large touch display for lessons, meetings and training rooms. Order one, or a board for every classroom, with a bulk quote." },
    chips: ["4K UHD", "Android 16", "8 GB RAM", "WiFi 6", "Bluetooth 5.2"],
    category: "boards",
    price: null,
    stock: "on_request",
    image: "/design/tile-boards.webp",
    specs: [
      { label: "Sizes", value: "65″ · 75″ · 86″" },
      { label: "Display", value: "4K UHD" },
      { label: "Built-in system", value: "Android 16.0 (2.2 GHz), 8 GB RAM" },
      { label: "Wi-Fi", value: "WiFi 6 (802.11ac)" },
      { label: "Bluetooth", value: "5.2" },
      { label: "Ports", value: "RJ45, HDMI 2.0 (4K@60Hz), Type-C (OTG), USB 2.0, USB 3.0 (for touch), RS232, MIC, TF card" },
      { label: "Compatible systems", value: "Windows, Mac OS, Android, Chrome OS, Linux (HID support)" },
      { label: "In the box", value: "Power cord, HDMI cable, USB cable, remote controller, NFC card, writing pen, wall-mounting brackets" },
    ],
  },
];

/** Rev laptops ship with Office and work with Revlock MDM, so buying one asks the buyer to confirm they have read the privacy policy. */
const MDM_TRACKED = new Set(["orion", "aelia"]);
export const isMdmTracked = (productId: string): boolean => MDM_TRACKED.has(productId);

/** Products in the Christmas sale. Their `price` above is the regular price. */
const IN_SALE = new Set(["orion", "aelia"]);

/**
 * Sale products get live `price` and `compareAtPrice` getters that read the
 * clock on every access, so the discount switches off at SALE_ENDS_AT
 * everywhere (order totals on the server included) with no redeploy. Don't
 * spread or clone a product: that would freeze the values.
 */
function withSalePricing(p: Product): Product {
  if (!IN_SALE.has(p.id) || p.price === null) return p;
  const regular = p.price;
  return Object.defineProperties({ ...p }, {
    price: { enumerable: true, get: () => saleAwarePrice(regular) },
    compareAtPrice: { enumerable: true, get: () => (isSaleActive() ? regular : undefined) },
  });
}

export const PRODUCTS: readonly Product[] = CATALOGUE.map(withSalePricing);

// ── Lookups & helpers ───────────────────────────────────────

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string): Product | undefined {
  return BY_ID.get(id);
}

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

/** Only in-stock products with a listed price can go in the cart. */
export function isPurchasable(p: Product): p is Product & { price: number } {
  return p.stock === "in_stock" && p.price !== null;
}

/** Whole-number percentage off the regular price, or 0 when the product isn't discounted. */
export function discountPercent(p: Product): number {
  if (p.price === null || !p.compareAtPrice || p.compareAtPrice <= p.price) return 0;
  return Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
}

export function specValue(p: Product, label: string): string | undefined {
  return p.specs.find((s) => s.label === label)?.value;
}

/** One-line spec summary for cards and cart lines, e.g. "Intel Core i5-13420H, 16 GB, 512 GB SSD". */
export function specSummary(p: Product): string {
  if (p.summary) return p.summary;
  return ["Processor", "Memory", "Storage"]
    .map((label) => specValue(p, label))
    .filter(Boolean)
    .join(", ");
}

/** Full display name, e.g. "DB19C (i5 configuration)". Disambiguates same-model variants. */
export function displayName(p: Product): string {
  return p.variant ? `${p.name} (${p.variant})` : p.name;
}

const NAIRA = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/** Whole naira, e.g. "₦350,000". Rounds, so use only for display. */
export function formatNaira(amount: number): string {
  return NAIRA.format(amount);
}

const NAIRA_KOBO = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Naira with kobo, e.g. "₦34,120.49". For past repayment figures in the admin dashboard. */
export function formatNairaKobo(amount: number): string {
  return NAIRA_KOBO.format(amount);
}

export const STOCK_LABEL: Record<StockStatus, string> = {
  in_stock: "In stock",
  on_request: "On request",
  out_of_stock: "Out of stock",
};

/**
 * Shown where the price would be for products without a listed price: they're
 * sold in bulk, with a minimum order quantity agreed on WhatsApp.
 */
export const BULK_ORDER_LABEL = "MOQ applies";

/** The price as shown to customers: the naira amount, or the bulk-order label. */
export function priceLabel(p: Product): string {
  return p.price === null ? BULK_ORDER_LABEL : formatNaira(p.price);
}

/** WhatsApp message used when a customer asks about an on-request product. */
export function productEnquiryMessage(p: Product): string {
  return `Hi Revrica, I'd like a quote for the ${displayName(p)} (${specSummary(p)}). Please share the price, minimum order quantity (MOQ) and availability.`;
}

/** Strip the fine print from a spec so it fits a small chip: no brackets, ®, "LCD" or extra options. */
function chipClean(value: string): string {
  return value
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/[®™]/g, "")
    .replace(/\s+LCD\b/i, "")
    .replace(/\s+with .*$/i, "")
    .replace(/\s+\+\s+.*$/, "")
    .replace(/(\d)(GB|TB)\b/g, "$1 $2")
    .trim();
}

/** Up to three short chips for a product card: display, processor, memory and storage. */
export function chipSpecs(p: Product): string[] {
  if (p.chips) return p.chips;
  const out: string[] = [];
  const display = specValue(p, "Display");
  const cpu = specValue(p, "Processor");
  const mem = specValue(p, "Memory");
  const storage = specValue(p, "Storage");
  if (display) out.push(chipClean(display));
  if (cpu) out.push(chipClean(cpu));
  const memStore = [mem && chipClean(mem).replace(/\s+LPDDR\d.*/i, ""), storage && chipClean(storage)].filter(Boolean).join(" · ");
  if (memStore) out.push(memStore);
  return out.slice(0, 3);
}

/** Value for a shop filter group, or null when the product has none. */
export type FilterGroup = { id: "screen" | "processor" | "memory" | "storage"; label: string; pick: (p: Product) => string | null };

const firstMatch = (value: string | undefined, re: RegExp) => value?.match(re)?.[0] ?? null;

export const FILTER_GROUPS: FilterGroup[] = [
  { id: "screen", label: "Screen size", pick: (p) => firstMatch(specValue(p, "Display"), /\d+(?:\.\d+)?″/)?.replace(".0″", "″") ?? null },
  {
    id: "processor",
    label: "Processor",
    pick: (p) => {
      const cpu = chipClean(specValue(p, "Processor") ?? "");
      if (!cpu) return null;
      return firstMatch(cpu, /(AMD Ryzen \d|Intel Core i\d|Intel Celeron|Intel N\d+|Intel Pentium|Quad-core ARM|Octa-core ARM)/) ?? cpu.split(" ").slice(0, 2).join(" ");
    },
  },
  { id: "memory", label: "Memory", pick: (p) => firstMatch(chipClean(specValue(p, "Memory") ?? ""), /\d+ ?(?:GB|TB)/)?.replace(/(\d)(GB|TB)/, "$1 $2") ?? null },
  { id: "storage", label: "Storage", pick: (p) => firstMatch(chipClean(specValue(p, "Storage") ?? ""), /\d+ ?(?:GB|TB)/)?.replace(/(\d)(GB|TB)/, "$1 $2") ?? null },
];
