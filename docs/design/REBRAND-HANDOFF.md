# RevStore rebrand: build handoff

Written 8 December 2026 for the chat that builds the rebrand. It adds to `docs/design/README.md` (the Christmas redesign handoff) and **replaces its colours and a few layouts**. Where the two disagree, this file wins.

## Where the design is

Design canvas: https://claude.ai/artifact/Fqe9TET2NHmF2SK1YKsLhR (anyone with the link can view it).

- Page **"FINAL · build this"** is the one to build from. It opens by default.
- Page **"Explorations"** holds earlier rounds. Do not build from it.

| Board on the FINAL page | What it is |
|---|---|
| 1 · Brand system | Colours, type, buttons, motion rules |
| 2 · Christmas home, light | Home during the Christmas period |
| 3 · Christmas home, dark | Same, dark mode |
| 4 · Home after Christmas | Home once the Christmas parts are off (light) |
| 5 · Hero carousel slides | Every hero slide, Christmas and after |
| 6 · Ad templates | Square, portrait and story ads |

The Christmas boards are interactive: press Play to see the hover animations, the carousel and the countdown.

**Not designed in this round:** shop, product pages, cart, checkout, gallery page, phone layouts, and the after-Christmas dark mode. Apply the same system to them. The old Christmas designs for those pages (in the earlier canvas, https://claude.ai/artifact/YPZtGT4VJnpch1xi2cLjtR) still hold the layouts. Only the colours change.

## What the rebrand is

The layout, logo and structure of the current site stay. The change is **colour**, plus the home page updates listed below. The brand colour is the crimson from the "Order in bulk and get a quote" slide (`#7A1820`). It replaces the dark brown maroon. Dark mode uses true black instead of dark brown.

## Colour tokens

| Token | New value | Replaces | Use |
|---|---|---|---|
| Rev Crimson | `#7A1820` | maroon `#4A0E10` | Hero cards, nav bar, Revlock band, Add to cart |
| Crimson deep | `#5E1118` | deep maroon `#2A0708` | Sale strip, newsletter band, gradient ends |
| Crimson mid | `#9E2430` | `#5B1A1E`, `#8E1B22` | Gradients, links on light |
| Crimson dark | `#430C11` | `#3A0B0D` | Flip counter digits |
| Crimson text on black | `#F0707A` | none | Links and eyebrows in dark mode (7 to 1 on black) |
| Black | `#0A0A0B` | `#150B0C`, `#170E0F` | Dark mode ground |
| Dark surfaces | `#151517`, `#1E1E21`, `#2A2A2E` | brown surfaces | Dark cards, rows, borders |
| Footer | `#17171A` light, `#050506` dark | `#2A0708`, `#0B0506` | Footer |
| Ink | `#111113` | `#171313` | Text |
| White | `#FFFFFF` | | Light ground, text on crimson |
| Soft | `#F4F2F1` | `#F5F3F1` | Section grounds |
| Gold | `#F3C46B` | buy orange `#FF6B1A` | Accents and sale text. Text on gold is `#1D0B02` |
| Sale green | `#0E3B2B` | unchanged | Free Rev Tab slide and card (Christmas only) |

**Buy orange (`#FF6B1A`) is dropped.** The client does not want it. The design uses gold (`#F3C46B`) in its place. `tailwind.config.ts` and `src/app/globals.css` (`--rs-orange`, `.sect-label`, `.focus-ring`) still use it. Swap those.

Open point to confirm with the owner: the brand board names gold as the buy colour, but the home boards show white hero buttons and crimson Add to cart buttons (see "Buttons" below). Check the colour of the buy buttons in the shop, product and checkout pages when they are built.

Fonts do not change: Sora for headings and prices, Plus Jakarta Sans for body, Poppins 700 for the logo wordmark only.

## Rules the client gave

- **White buttons and ornament on the Christmas pages, in both modes.** The gold CTA buttons (Shop the sale, Claim a spot, Subscribe, and the header Christmas Sale button) are **white with `#1D0B02` text**. The hanging 20% ornament is white (circle `#FFFFFF`, string and cap `#CFCFD4`). Exception: on the light page the header Christmas Sale button is white with a 2px `#7A1820` border and `#7A1820` text, because plain white would vanish on the white header.
- **No overlay of the counters on the hero.**
- **Logo and header:** logo at the left edge, actions at the right edge (see Header).

## Home page: what changed from the live design

Order of sections, top to bottom:

1. Announcement bar with Christmas lights (Christmas only)
2. Header
3. Hero carousel
4. Counters: **Christmas Sale closes in** first, **Free Rev Tabs left** second (Christmas only). They sit below the hero with 40px of space. They no longer overlap it. Grid is `1.2fr 1fr`.
5. Christmas deals / Popular laptops: three cards on the Christmas page, four on the normal page
6. Shop by category
7. **360 support** (new)
8. **Revlock MDM** (replaces "Built for the way Nigeria works and learns")
9. Rev Gallery
10. Share your Rev
11. Newsletter and footer

### Header

- Inner row is `max-width: none; padding: 0 32px`, so the logo is at the left edge and the Christmas Sale button, search, theme toggle, account and cart are at the right edge. The nav stays centred.
- The Christmas Sale button has a small Santa cap on its **top-right** corner (about 34 by 30px, rotated 14 degrees, red `#E8242B` with a white trim and pompom).
- The logo keeps its Christmas cap. The cart in the logo changes from orange to a gold-yellow gradient (stops `#FFD670`, `#F6CC6E`, `#F3C46B`, `#E5B055`).

### Christmas lights (announcement bar)

- The strand is wider than the page and marches left, looping every 9 seconds (translate `-600px`, linear).
- Each bulb bounces down 4px and swells to 1.3 times with a white glow, in a 1.1 second loop. Delays are `0`, `.28s`, `.55s`, `.83s` for the four colours.
- **The strand must overlay what is below it.** The row is 38px tall with `overflow-x: clip; overflow-y: visible; position: relative; z-index: 60; pointer-events: none`, and the SVGs need `overflow: visible`, otherwise the bulbs are clipped at their own box.
- Turn all of it off under `prefers-reduced-motion`.

### Deal cards (Christmas deals and Popular laptops)

The boxed cards are replaced by photo cards. Reuse the pattern already in `src/styles/store.css` for `.rv-cats` and `.rv-cat`.

- Row is `display: flex; gap: 20px`. Each card is `flex: 1 1 0` with a transition on `flex-grow`. On row hover every card goes to `.82`, and the hovered card goes to `1.45`. This is the same grow-and-shrink as Shop by category. Under 900px wrap to two per row, under 600px one per row.
- Card: 560px tall, 28px corners, text overlaid on the photo at the bottom over a gradient scrim in the card's own colour.
- Laptop photo is about 96% of the card width, centred at 36% from the top. On hover it moves up, scales to 1.14 and rotates -2.5 degrees with a deeper shadow. A crimson radial glow fades in behind it.
- Rest state: name, one line of text, price. On hover (and on keyboard focus) two buttons slide up: **Details** (outline) and **Add to cart** (crimson, white text). On touch screens the buttons are always shown.
- **Christmas page:** three cards (Rev Orion 12″, Rev Aelia 14″, and the green free Rev Tab card with **Claim a spot**). **"See every Christmas deal" is removed**, so there is room for more cards.
- **Voucher tag** on the sale laptops: a crimson price-tag shape reading "−20%" in gold, 16px, with a notch on the left, a small hole and a thin gold string, rotated -11 degrees. It tilts a little on hover. Build it with `clip-path: polygon(0 50%, 13px 0, 100% 0, 100% 100%, 13px 100%)`. It is **Christmas only**.
- **Normal page:** four cards (Orion, Aelia, Nova, Helia) with the same hover behaviour and no tag. Nova and Helia prices are still `[Price]` in the design.

### Shop by category

Unchanged. Keep the current grow-on-hover behaviour.

### 360 support (new section)

- Own section on a neutral ground: `#F4F2F1` in light mode, `#0A0A0B` in dark mode. It sits **before** Revlock.
- Left: eyebrow "360 support · Ikeja, Lagos", headline "In the heart of Ikeja, a call away.", one line of text, two points (**Technical support**: setup, repairs and upgrades by our own technicians. **Customer care**: a team on the phone and WhatsApp to answer and follow up), then **Call our team** (crimson) and **Talk to us on WhatsApp** (outline).
- Right: two overlapping rounded photo cards, a technician on the left and a customer care team on the right, each with a white pill label.
- **Photo slots:** S09 technician repairing a Rev laptop in the Ikeja workshop, S10 customer care team on calls. The owner is generating these with ChatGPT.

### Revlock MDM section

- Crimson band. Headline **"Know where your Rev is."** (not "every Rev").
- Short text, three tags (Track, Lock, Support), buttons **See how Revlock works** and **Talk to us on WhatsApp**.
- Right: a dark dashboard mock (map with pins, device rows with battery and Locate or Lock buttons) and a white WhatsApp support bubble.
- Keep the copy short. The owner wants the dashboard to carry the "we are a tech company" message, not paragraphs.

### Hero carousel

See board 5 for every slide.

- **Christmas:** (1) 20% off Rev laptops for work and school, crimson, with the white 20% ornament, Aelia behind Orion. (2) Free Rev Tab 10″, green, with "7 of 10 left" and a Free badge. (3) Order in bulk and get a quote, crimson.
- **After Christmas:** (1) Laptops made for work and school. (2) A tablet for lessons and homework, on **black** with a crimson glow. (3) Order in bulk and get a quote. (4) **Proposed** Revlock slide, "Know where your Rev is."
- The owner wants **more effects on the carousel devices** (rotating laptops, other animation) and will specify them when the slides are built. This is not designed yet.

## Christmas lifecycle (already in code)

`src/lib/sale.ts` already handles timing, so build the new pieces behind the same flags:

- **5 January 2027, 23:59:59 Lagos:** the sale ends. Prices, countdown, sale strip, badges and the −20% voucher tag go off (`isSaleActive()`).
- **5 January 2027, end of day:** the Christmas look goes off (`isChristmas()`): lights, ornament, cap on the logo and the Christmas Sale button, snow, gift tags, flip counters. The owner says the Christmas-only pieces come off in January, which matches this.

Board 4 shows the page with all of that off.

## Where to change things in the code

- `src/components/home/HomeSections.tsx`: carousel slides, deals, categories, the old "Built for the way Nigeria works" band (`PhotoBand`) to replace with 360 support and Revlock, section order in `HomeSections`.
- `src/components/shop/StoreCard.tsx`: the card to replace with the new photo card (also used on shop pages, so decide whether shop keeps the old card).
- `src/components/StorefrontHeader.tsx`, `StoreLogo.tsx`, `Festive.tsx`: header layout, logo gradient, cap, lights.
- `src/styles/store.css`, `src/app/globals.css`, `tailwind.config.ts`: tokens. Replace `--rs-maroon`, `--rs-orange` and the `maroon-*` and `ink-*` Tailwind colours with the table above.

## Images

Photos come from the owner. Slots: hero S01 to S03, 360 support S09 and S10. Do not use stock photos.

ChatGPT prompts the owner is using for S09 and S10 (add to each: *photorealistic editorial photography, natural daylight with soft warm indoor light, authentic Lagos setting, real skin texture, 4:5 portrait, a hint of deep crimson `#7A1820` in the environment, no text, no logos, no watermarks*):

- **S09:** A Nigerian technician in a neat dark polo shirt and anti-static wrist strap, repairing a slim laptop at a clean bright workbench in a busy but organised electronics workshop in Computer Village, Ikeja, Lagos. Open laptop with its back panel off, precision screwdrivers and a replacement part on a mat. Shelves of boxed devices softly blurred behind. Focused and confident. Medium shot, shallow depth of field.
- **S10:** A small team of friendly Nigerian customer care agents in smart casual clothes wearing headsets, answering calls at tidy desks with laptops, in a bright modern call centre in Ikeja, Lagos. One agent in the foreground smiling as she speaks, others softly blurred behind. Medium shot, shallow depth of field.

## Taste notes (from the earlier handoff, still true)

Pill buttons, 20 to 32px corners, no heavy shadows, touch targets at least 44px. It should look designed by a person: no numbered or tracked-capitals eyebrows, no decorative line art.
