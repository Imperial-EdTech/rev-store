# RevStore redesign: build handoff

Written 7 December 2026. **The Christmas sale ends Tuesday 22 December 2026**, so build the sale path first.

The owner has chosen the design below and wants to build it. No app code has been changed for the redesign yet.

## Where the design is

- `docs/design/screens/` holds the screens as plain HTML. They are the reference to build from.
- Design canvas, page "FINAL · build this": https://claude.ai/artifact/TfvKbCWNjzR9DVLSwLNUYW (anyone with the link can view it). The other pages are earlier options (Style A, B, C). Do not build from them.

To view the screens with images and fonts, serve the repo folder locally rather than opening the files directly. Do not leave that server running: it can also serve `.env.local`.

```powershell
python -m http.server 4599 --bind 127.0.0.1
```

Then open http://localhost:4599/docs/design/screens/home.html

| Screen | File | Existing route |
|---|---|---|
| Home | `home.html`, `mobile-home.html` | `src/app/page.tsx` |
| Shop | `shop.html` | `/products` |
| Product | `product.html`, `mobile-product.html` | `/products/[id]` |
| Sale and registration | `sale.html`, `mobile-sale.html` | new |
| Checkout | `checkout.html` | `/checkout` |
| Colours, type, buttons | `design-system.html` | |

Not designed: phone layouts for shop and checkout, the `/cart` page, order success, privacy, and the RevLearn, tech audit and nomination pages. Follow the same system for them.

## What the final design is made of

- **Home:** Style A (maroon): large hero card, the two Christmas deals side by side, "first 10 get a free Rev Tab" band, shop by category. Added below the hero: the countdown from Style B, restyled to A. Added further down: "Open it and get to work" (Office and MDM) from Style C.
- **Header:** Style B's layout in Style A's colours: sale strip, logo, wide search, Cart button, maroon category bar.
- **Shop and product:** Style C's layouts in Style A's colours and type.
- **Sale, checkout and phone screens:** same treatment. The owner did not comment on sale and checkout, so confirm them when they are built.

Taste: the owner wants it to look designed by a person. Avoid numbered or tracked-capitals eyebrows, one accent-coloured word in headlines, decorative line art and heavy outlines.

## Design system

| Token | Value | Use |
|---|---|---|
| Maroon | `#4A0E10` | brand, nav bar, hero |
| Deep maroon | `#2A0708` | sale strip, footer |
| Buy orange | `#FF6B1A` (text on it `#1D0B02`) | buy actions only |
| Orange text on light | `#B34200` | links and counts |
| Gold | `#F3C46B` | sale only; remove after the sale |
| Peach | `#FFE9CC` | countdown band, sale price box |
| Ink | `#171313` | text |
| Grey | `#5F5755` (struck price `#6B6360`) | secondary text |
| Line | `#E7E2DF` | borders |
| Ground | `#F5F3F1` | page background |
| Green | `#146C43` | stock, savings |
| Logo orange | `#E2701E` | logo mark only |

- Sora 600 to 800 for headings and prices. Plus Jakarta Sans for body and controls. Poppins 700 for the header logo wordmark only.
- Content width 1280px with 24px side padding. Pill buttons. Cards have 20 to 28px corners and no heavy shadows. Touch targets at least 44px.
- `tailwind.config.ts` already has the maroon and orange. Its deep maroon (`#2E0608`) and ink (`#121212`) differ slightly from the table. `globals.css` already loads Sora and Plus Jakarta Sans.

## Sale rules

- 20% off: Rev Orion ₦350,000 → ₦280,000, Rev Aelia ₦400,000 → ₦320,000.
- The first 10 to register get a free Rev Tab (assumed: the 10″ Wi-Fi model).
- Rev laptops come with Office. MDM tracking is offered.
- Payment is by bank transfer, with the receipt sent on WhatsApp (details in `src/lib/contact.ts`).
- Countdown target used in the screens: `2026-12-22T23:59:59+01:00`.

## Build notes

1. Suggested order: header and home, product, sale registration, then shop and checkout.
2. Sale prices: `src/lib/catalog.ts` is the single source of truth and already has `compareAtPrice`. Order prices are recalculated on the server, so the sale price must apply there too, and it must stop on its own after the end time.
3. The free-tablet count must be kept in the database and claimed atomically, so an eleventh person cannot get a spot. One registration per phone number. `[LIVE COUNT]` in the screens marks where it shows. There is no sale registration table or endpoint yet.
4. MDM tracking needs clear consent at checkout and an update to the privacy page.
5. The countdown, sale strip, badges and gold all need an "after the sale" state.

## Database and project state

- Branch `revamp/cleanup-and-security`. Financing was removed and security was hardened (commit `74e3ab3`).
- The current Supabase project ref starts `ublnjr`. `20261203000000_security_hardening.sql` is applied.
- The database history contains `20261111103148_upgrade_to_current_schema_keep_legacy_data`, which is **not in the repo**, so a plain `supabase db push` will not match. Fetch the remote history into a scratch folder (`supabase migration fetch --workdir`), add the new migration there, and push from there.
- The server key is `SUPABASE_SECRET_KEY` in `.env.local`. That file is not in git; copy it across by hand if you move machines.
- Real form submissions and signed-in admin have not been tested.

## Still needed from the owner

Text in `[brackets]` in the screens marks missing information.

- Must a person buy a laptop to get the free tablet? What is the payment deadline, and how is the tablet collected?
- Office edition and licence length.
- MDM: what it does, what it costs, how long it lasts.
- Delivery areas, fees and times. Laptop warranty term.
- Confirm pickup in Ikeja, and the school tech audit offered alongside bulk supply.
- Photos: a teacher using an Orion with two pupils; the Aelia (it reuses the Orion photo); the Orion closed, ports, keyboard and in a bag; the front of the Rev Tab.
- Master logo as SVG. The logo orange and the button orange differ: keep both?
- Shop name: "Revrica Store" (header) or "RevStore" (footer)?
- Where RevLearn, the tech audit and teacher nominations sit in the new navigation.

The device names in the tracking illustration on the home page are made up.

The Revrica brand guidelines PDF is not in the repo ("Revrica Brand Guidelines-selection.pdf", in the owner's Downloads).
