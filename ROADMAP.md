# Masala Store — Project Roadmap

Fully custom Shopify (Online Store 2.0) theme for a premium Indian masala brand.
**Priority: an attractive, fully customizable UI wired to real Shopify data.**
Dummy data is used until real products, photography and brand assets are ready.

Project path: `d:\Masala-website` · Base: **Shopify Skeleton Theme v1.0.0** · Store: `uemdmz-e8.myshopify.com`

---

## Status

| Phase | Name | Status |
|---|---|---|
| 0 | Inputs from the brand | ⏳ Waiting (dummy data in use) |
| 1 | Setup (Skeleton base) & dummy data | ✅ Done |
| 2 | Design system | 🟡 Built — awaiting visual review in preview |
| 3 | Data model (metafields / metaobjects) | ⬜ |
| 4 | Global UI (announcement, header, cart drawer, search, footer) | ⬜ Next |
| 5 | Homepage sections | ⬜ |
| 6 | Collection, product, cart & content pages | ⬜ |
| 7 | Apps & integrations | ⬜ |
| 8 | QA, performance, accessibility | ⬜ |
| 9 | Launch | ⬜ |

---

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Platform | Shopify OS 2.0, custom theme | Shopify handles payments, inventory, orders, shipping |
| Base | **Skeleton v1.0.0** (stable; sections + JSON templates) | 100% own code, no unused CSS/JS, no style fights. The v2 release candidate (block-composition syntax) is pre-release, so not used |
| Commerce JS | Our own (`masala-cart.js` etc.) | Built for this theme; O2 Farms used only as a light reference |
| Stack | Liquid + HTML + CSS tokens + vanilla JS (custom elements) | No framework or build step; full Theme Editor support |
| Customizable | Section schema + blocks, color schemes, metafields, metaobjects | Everything editable from the Theme Editor |
| Version control | Git (`main`) → GitHub → Shopify GitHub integration | Earlier Dawn attempt kept on `archive/dawn-approach` |

---

## Design references (inspiration only — never copy)

Full component study: [docs/design-references.md](docs/design-references.md).

| Site | What we borrow (patterns) |
|---|---|
| zofffoods.com | Shop by dish, process steps, deal of the day, "pairs well with" bundle, pincode/COD, spice-specific product tabs |
| forestessentialsindia.com | Premium restraint, typography, gifting feel (site blocks automated study) |
| superyou.in | Bold color blocking, combo grid with % off, oversized type, benefit chips on cards |
| thepahadistory.com | Origin storytelling, size cards + quantity bundles, free-shipping progress, FAQ, tabbed bestsellers |
| soultree.in | Earthy heritage, ingredient-first product tabs, certification row |
| juicychemistry.com | Hover second image, trust strip, structured product accordions, routine-style bundles |
| catchfoods.com | Spice category architecture, recipe-led grid, USP icon row |

### Visual direction

| Token | Value | Use |
|---|---|---|
| Chilli red | `#651E24` | Hero, dark sections |
| Turmeric gold | `#D99B24` | Accents, highlights, badges |
| Warm ivory | `#F7F0E4` | Light content sections |
| Heritage green | `#263D2B` | Ingredient / origin sections |
| Ink | `#211B18` | Body text, dark scheme |

Fraunces (headings, italic accents) + DM Sans (body), both from Shopify's font library and switchable in the editor.

---

## Phase 0 — Inputs from the brand (blocks final design, not code)

- [ ] Brand name, logo (SVG), tagline
- [x] Shopify dev store (`uemdmz-e8`), dummy catalog imported
- [ ] Real product list: names, pack sizes, MRP, SKUs, categories
- [ ] Photography: packshots, spice textures, finished dishes
- [ ] Compliance: FSSAI licence no., manufacturer address, net qty, MRP incl. taxes, shelf life, GSTIN, refund policy
- [ ] App choices: payments (Razorpay / Shopify Payments + COD), shipping (Shiprocket / Delhivery), reviews (Judge.me), WhatsApp

## Phase 1 — Setup & dummy data ✅

- [x] Skeleton v1.0.0 imported on a fresh `main`; Dawn attempt archived on `archive/dawn-approach`
- [x] `README.md`, `CLAUDE.md`, this roadmap, `shopify.theme.toml` (CLI environments), `.shopifyignore`, `.gitattributes`
- [x] Dummy catalog `dummy-data/products.csv` (22 products / 39 variants) + store setup guide
- [x] Dev store created, CSV imported, collections & menus created
- [x] Reference-site component study → `docs/design-references.md`
- [x] `shopify theme check`: 0 errors, 0 warnings
- [ ] CLI login with the store-owner account (`shopify auth logout` → `shopify theme dev -e development`)
- [ ] GitHub repo + push

## Phase 2 — Design system 🟡

Files: `snippets/masala-tokens.liquid`, `assets/critical.css`, `assets/masala-base.css`, `assets/masala-motion.js`,
`assets/masala-cart.js`, `assets/masala-product-card.js`, `snippets/masala-product-card.liquid`,
`snippets/masala-placeholder-art.liquid`, `snippets/masala-icon.liquid`, `sections/masala-styleguide.liquid`,
`config/settings_schema.json`, `config/settings_data.json`, `locales/en.default.json`

- [x] Own theme settings: Logo, Colors (6 schemes + brand accents), Typography, Layout & shape, Product cards, Motion
- [x] Color schemes: Ivory, Paper, Chilli, Turmeric, Heritage Green, Ink
- [x] Tokens: type scale, spacing, radius (card / button / input settings), elevation, motion
- [x] Components: buttons (6 styles + loading / added states), badges, heat meter, size pills, price, rating, ornament
- [x] Product card: hover image, badges, heat, size pills → price + variant, quick add via `masala-cart.js`
- [x] Illustrated placeholder art for products without photos
- [x] Scroll reveal with reduced-motion + no-JS failsafe
- [x] Style guide (temporary homepage + `?view=styleguide`)
- [ ] Visual review in `shopify theme dev`

## Phase 3 — Data model

| Kind | Name | Fields |
|---|---|---|
| Product metafields | `spice.*` | heat_level (1–5), origin, tagline, ingredients, how_to_use, shelf_life, pairs_with (products), veg, lab_report (file) |
| Metaobject | `dish` | name, image, description, products, recipe |
| Metaobject | `recipe` | title, image, cook_time, serves, difficulty, ingredients, steps, masalas (products) |
| Metaobject | `testimonial` | quote, name, city (real reviews only) |
| Metaobject | `process_step` / `origin_story` | title, image, text |

Collections: Whole Spices, Ground Spices, Blended Masalas, Ready to Cook, Combos & Gifts, Bestsellers, dish collections.

## Phase 4 — Global UI

| Section | Reference patterns | Features |
|---|---|---|
| Announcement bar | ZOFF, Pahadi | Rotating, dismissible, block-based messages; optional ticker mode |
| Header | ZOFF, Pahadi, Forest Essentials | Transparent over hero → solid compact on scroll, image mega menu, mobile drawer, search, account, cart count |
| Cart drawer | SuperYou, Pahadi | Free-shipping progress, "goes well with" upsell, qty / remove, note, loading & error states |
| Predictive search | Juicy | Products, collections, pages |
| Footer | SoulTree, Pahadi | 4 columns, newsletter, social, WhatsApp float, payment icons, **FSSAI no.** |

## Phase 5 — Homepage

| # | Section | Reference | Signature detail |
|---|---|---|---|
| 1 | `masala-hero` | Forest Essentials + SuperYou + ZOFF | Cinematic single or slides with counter, big serif headline, 2 CTAs, light parallax / particles, mobile image |
| 2 | `masala-usp-strip` | Catch, Juicy | Icon + label trust row |
| 3 | `masala-categories` | ZOFF / SoulTree | Image tiles with counts, zoom + color-wash hover; grid / scroller / bento |
| 4 | `masala-bestsellers` | ZOFF + Pahadi | Tabs by category, real product cards, swipe on mobile |
| 5 | `masala-shop-by-dish` | ZOFF | Dish chips swap products without reload |
| 6 | `masala-process` | ZOFF, Catch | 4 numbered steps: source → clean → cool-grind → pack |
| 7 | `masala-story` | Pahadi + SoulTree | Editorial split, founder quote, optional video |
| 8 | `masala-marquee` | SuperYou | Slow ingredient ticker |
| 9 | `masala-combos` | SuperYou + Pahadi | Big combo cards, what's inside, % saved |
| 10 | `masala-recipes` | ZOFF, Catch | Recipe cards + "shop the masalas" |
| 11 | `masala-reviews` | all | Real reviews only |
| 12 | `masala-faq` | Pahadi | Accordion + FAQ structured data |
| 13 | `masala-newsletter` | Forest Essentials, ZOFF | Full-width banner, Shopify customer form |

Every section: color scheme picker, spacing, text & image settings (desktop + mobile), reorderable blocks, preset.

## Phase 6 — Rest of the store

- **Collection**: banner (desktop / mobile), intro + read more, filters (type, price, dish, heat), sort, count, load more, FAQ / buying guide
- **Product**: gallery + zoom, size cards with "best value", quantity bundles, free-shipping line, pincode / COD, MRP incl. taxes,
  sticky mobile add-to-cart, heat meter, trust chips, tabs (description / origin / how to use / ingredients & storage / lab report / FAQ),
  "complete the dish" bundle, recipes, reviews, cross-sell, FSSAI
- **Combo / gift product**: what's-inside grid, gift message
- **Cart page**, **Search**, **Recipes** index + detail, **About**, **Contact / FAQ**, **404**, **Password**, **Policies**

## Phase 7 — Apps & integrations

Payments + COD, Shiprocket, Judge.me (restyled), WhatsApp, GA4 + Meta pixel via Customer Events. Minimal apps.

## Phase 8 — QA

- `shopify theme check` 0 / 0 · `node --check` on JS
- Mobile 4G targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms (measured, not promised)
- Keyboard, focus, AA contrast, alt text, reduced motion
- Android Chrome, iPhone Safari, tablet, 1440 desktop
- Cart flows, sold-out variants, discounts, COD test order
- SEO: one H1, meta, product / FAQ structured data, sitemap

## Phase 9 — Launch

Unpublished theme review → domain → payments / shipping live → remove password → publish (with approval) → monitor.

---

## Timeline (1 dev + AI agent)

| Week | Deliverable |
|---|---|
| 1 | Setup ✅, design system ✅ (review pending), data model |
| 2 | Announcement bar, header + mega menu, cart drawer, footer, search |
| 3 | Hero, USP strip, categories, bestsellers |
| 4 | Shop by dish, process, story, marquee |
| 5 | Combos, recipes, reviews, FAQ, newsletter → homepage done |
| 6–7 | Product page, collection page, cart page |
| 8 | Recipes, about, contact, search, 404, apps |
| 9 | QA |
| 10 | Launch |

## Premium UI rules

1. Every section has its own layout — no repeated 4-card grid.
2. Alternate schemes: ivory → chilli → ivory → green.
3. Generous whitespace (96–160 px section padding on desktop).
4. Purposeful motion, one easing curve.
5. Real packshots + real food; never mix stock with product.
6. No invented reviews, certifications or claims.
