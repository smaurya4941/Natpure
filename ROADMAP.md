# Masala Store — Development Roadmap

Fully custom Shopify (Online Store 2.0) theme for a premium Indian masala brand.
**Priority: an attractive, fully customizable UI wired to real Shopify data.**
Dummy data until real products, photography and brand assets are ready.

Project: `d:\Masala-website` · Base: **Shopify Skeleton v1.0.0** · Store: `natpure-tk1mna7j.myshopify.com`
Design references: [docs/design-references.md](docs/design-references.md) · Rules: [CLAUDE.md](CLAUDE.md)

---

## Status

| Phase | Name | Est. | Status |
|---|---|---|---|
| 1 | Setup & dummy data | — | ✅ Done |
| 2 | Design system | — | ✅ Done (reviewed at 375 / 1440) |
| A | Unblock: preview, GitHub, review theme | 0.5 day | ✅ Done |
| 3 | Data model (metafields + metaobjects) | 2 days | ✅ Done |
| 4 | Global UI (announcement, header, search, cart drawer, footer) | 1.5 weeks | ✅ Done |
| 5 | Homepage (13 sections) | 2.5 weeks | ✅ Done |
| 6 | Shopping pages (product, collection, cart, search) | 2 weeks | ✅ Built, QA-clicked at 375 / 1440 — live push pending approval |
| 7 | Content pages (recipes, story, contact, FAQ, 404, password) | 1 week | ⬜ Next |
| 8 | Apps & integrations | 3 days | ⬜ |
| 9 | QA, performance, accessibility | 1 week | ⬜ |
| 10 | Real content swap & launch | 3–5 days + 2 weeks monitoring | ⬜ |

Total ≈ **10–11 weeks** (1 developer + AI agent). Photography and real product data must arrive by **week 8**.

---

## How every phase is worked

1. Branch `phase-N-name` from `main`.
2. Build in small groups (one section or component at a time) → `shopify theme check` (0/0) + `node --check`.
3. Review in `shopify theme dev -e development` at **375px and 1440px**, and in the Theme Editor (every setting works).
4. Commit per section; merge to `main` at the end of the phase.
5. Pull Theme Editor JSON → push to the **unpublished review theme** → share preview link for sign-off.

**Definition of done for any section:** editable in Theme Editor (settings, blocks, preset, color scheme) · real Shopify data ·
mobile + desktop layouts · keyboard + screen-reader usable · reduced motion respected · images responsive and lazy
below the fold · no console errors · empty states handled (no image, no products, long titles).

---

## Phase 1 — Setup & dummy data ✅

- [x] Skeleton v1.0.0 on fresh `main`; Dawn attempt on `archive/dawn-approach`
- [x] README, CLAUDE.md, ROADMAP, `shopify.theme.toml`, `.shopifyignore`, `.gitattributes`
- [x] Dummy catalog: 22 products / 39 variants (`dummy-data/products.csv`), collections + menus in store
- [x] Reference-site component study (`docs/design-references.md`)

## Phase 2 — Design system ✅

- [x] Theme settings: Logo, Colors (6 schemes + brand accents), Typography, Layout & shape, Product cards, Motion
- [x] Tokens (`masala-tokens`), reset + grid (`critical.css`), components (`masala-base.css`)
- [x] Buttons, badges, heat meter, size pills, price, rating, ornament, product card, placeholder art
- [x] `masala-cart.js` (Ajax Cart API + `<masala-product-form>`), `masala-motion.js` (scroll reveal)
- [x] Style guide (temporary homepage + `?view=styleguide`)
- [x] Visual review at 375 / 1440 → fixes: clearer chilli icon, per-scheme accent (eyebrow/ornament), mobile card meta layout

## Phase A — Unblock ✅

- [x] CLI logged in with the store-owner account; `shopify theme dev -e development` running
- [x] Style guide reviewed at 375 / 1440 (headless Chrome, mobile emulation); fixes applied; no horizontal overflow
- [x] GitHub: https://github.com/smaurya4941/Natpure (`main`; archive branch kept local)
- [x] Review theme **Masala – Review** #192924156189 (unpublished) + `review` env
- [ ] Optional: connect GitHub repo to the store for auto-sync of `main`

**Exit:** live preview works, review theme exists, repo on GitHub.

---

## Phase 3 — Data model ✅

Makes "Shop by dish", heat meter, recipes and product tabs data-driven instead of tag hacks.

| # | Task | Output |
|---|---|---|
| 3.1 | Product metafield definitions, namespace `spice` | heat_level (integer 1–5), tagline (single line), origin (single line), ingredients (rich text), how_to_use (rich text), shelf_life (single line), storage (single line), veg (boolean), pairs_with (product list), lab_report (file), best_for (list of `dish` metaobjects) |
| 3.2 | Metaobject definitions | `dish` (name, image, description, collection, recipe) · `recipe` (title, image, cook_time, serves, difficulty, ingredients, steps, masalas → products) · `testimonial` (quote, name, city, rating, product) · `process_step` (number, title, text, image) · `faq` (question, answer, group) |
| 3.3 | Setup guide | `dummy-data/data-model.md` — click-by-click Admin steps (Settings → Custom data) |
| 3.4 | Dummy values | Extend `generate-products-csv.mjs` with metafield columns; `dummy-data/metaobjects.md` with 7 dishes, 6 recipes, 6 sample testimonials (marked SAMPLE), 4 process steps, 8 FAQs |
| 3.5 | Theme reads metafields | Card + later PDP use `spice.*` first, tag fallback second |

**Exit:** metafields visible in Admin product pages; metaobject entries exist; card heat/tagline read from metafields.

**Delivered:** 11 `spice.*` product metafields + 5 metaobject types created by `dummy-data/setup-data-model.mjs` (31 entries, 218 product values);
UI snippets: product details tabs, heat meter, veg mark, dish tile/chip, recipe card, testimonial card (Sample label), process step, FAQ + JSON-LD,
metaobject ordering helper; live preview `/pages/contact?view=data-model`; guide `docs/data-model.md`. Reviewed at 375 / 1440.

---

## Phase 4 — Global UI ✅

### 4.0 Shared building blocks (`assets/masala-ui.js` + CSS)
- `<masala-drawer>` / `<masala-modal>`: open/close, focus trap, Esc, scroll lock, return focus, overlay click
- `<masala-disclosure>` (dropdowns / accordions), `MasalaSections.fetch(sectionId, url)` (Section Rendering API helper)
- Theme settings added: social links, WhatsApp number, free-shipping threshold, FSSAI licence no., cart type (drawer / page)

### 4.1 Announcement bar — `sections/masala-announcement.liquid`
- Blocks: message (text, link, optional icon) · modes: rotate (fade, auto + pause on hover) or ticker (marquee)
- Dismissible (remembered per session) · color scheme · schedule-free, editor-friendly

### 4.2 Header — `sections/masala-header.liquid`
- Logo (normal + inverse), main menu (`link_list`), search, account, cart with live count
- **Mega menu**: per top-level item, optional promo blocks (image + heading + link) and collection thumbnails
- Sticky; shrinks on scroll; **transparent over hero** option (homepage only) → solid on scroll
- Mobile: drawer menu with nested accordions, promo tile, social links
- Keyboard: arrow/Tab through menus, Esc closes, `aria-expanded`

### 4.3 Predictive search — `sections/masala-predictive-search.liquid` + `masala-search.js`
- Search drawer/modal → `/search/suggest` with section rendering; products (image, price), collections, pages, queries
- Debounced, keyboard navigable results, "View all results", empty + error states

### 4.4 Cart drawer — `sections/masala-cart-drawer.liquid` + `masala-cart-drawer.js`
- Opens on `masala:cart:change` (from add) and on cart icon; re-renders via Section Rendering API
- Line items: image, title, variant, price/compare, qty stepper, remove, line errors (stock limits)
- **Free-shipping progress bar** (threshold setting), cart note, "Goes well with" upsell (collection or recommendations)
- Subtotal, taxes note, checkout button, empty state with featured collection
- No-JS fallback: cart icon links to `/cart`

### 4.5 Footer — `sections/masala-footer.liquid`
- Blocks: brand (logo, text, social), menu column (×N), newsletter (customer form), contact (address, phone, email, hours)
- Bottom bar: copyright, policies, payment icons, **FSSAI no.**, "Made in India" style badge slot
- Floating WhatsApp button (setting-controlled)

**Exit:** header/footer/announcement replace Skeleton's; add-to-cart from any card opens the drawer; search works.

**Delivered:**
- `masala-ui.js` — `<masala-drawer>` (focus trap, Esc, overlay, scroll lock, return focus, one open at a time, `data-masala-open` openers with no-JS href fallback), `<masala-disclosure>` (animated `<details>`, accordion groups, open-above-breakpoint), `MasalaSections.fetch/html`.
- `masala-cart.js` — bundled section rendering (`[data-cart-section]` → `sections=` on add/change), `masala:cart:error`, count bump, `updateNote()`.
- Theme settings: Cart (drawer/page, free-shipping threshold + note, upsell/empty collections, note, login line, trust line, scheme), Search (suggestions, popular searches, trending collection), Social media, WhatsApp & support, Compliance (FSSAI no. + logo).
- `masala-announcement` — rotate (pause on hover/focus/hidden tab, arrows) or seamless ticker; dismissible per session (re-appears when messages change); icon + link label blocks.
- `masala-header` — logo left/centre, sticky (off / always / hide-on-scroll-down), shrink on scroll, transparent-over-homepage option, simple dropdowns, **mega menu blocks** (collection tiles with product counts, 2 promo tiles, nested link columns), hover intent + full keyboard support, page scrim; mobile drawer with animated accordions, swipeable collection tiles, promo, account, WhatsApp help, social.
- Predictive search — top overlay, popular-search chips + trending products before typing; `/search/suggest` section rendering (suggestions, collections, articles, pages, products with price), debounced + cached + aborts stale requests, ARIA combobox with ↑/↓/Enter/Esc.
- `masala-cart-drawer` — free-shipping progress (hidden for non-store currencies), line items (variant, each-price, discounts, properties), debounced qty stepper, remove, stock-limit notice, upsell excluding cart items, order note (background save), savings, taxes note, checkout with total, login line; empty state with products; focus/scroll preserved across re-renders.
- `masala-footer` — newsletter band (customer form, success/error), brand, menu columns (accordions on mobile), contact (+WhatsApp), text, app blocks; oversized wordmark; FSSAI + badge slot + payment icons; policies; back to top. Floating WhatsApp button (theme setting).
- `dummy-data/setup-navigation.mjs` — builds the demo main menu (needs navigation scopes).
- Verified at 375 / 1440: mega menu, mobile drawer, search (typed + default), cart drawer (add, +/−, remove, upsell add, note), empty cart, footer. Theme check 0/0.

---

## Phase 5 — Homepage ✅

### 5.0 Shared section components (first)
- `snippets/masala-section-heading.liquid` (eyebrow, heading with *italic accent*, text, link, alignment)
- `<masala-carousel>` — scroll-snap track, prev/next, dots/counter "01/05", swipe, autoplay with pause, reduced-motion aware
- `<masala-tabs>` — accessible tabs (roving tabindex), lazy panel rendering
- `snippets/masala-media.liquid` — image / video (self-hosted or YouTube) with mobile override, focal point
- `<masala-countdown>` (deal of the day)

### 5.1–5.13 Sections (build in this order)

| # | Section | Reference | Key features | Days |
|---|---|---|---|---|
| 1 | `masala-hero` | Forest Essentials, SuperYou, ZOFF | Single cinematic or slideshow; desktop + mobile media; big serif headline with italic accent; 2 CTAs; parallax + optional spice-particle layer (canvas, paused off-screen); slide counter; LCP-prioritized image | 2.5 |
| 2 | `masala-usp-strip` | Catch, Juicy | Icon + label blocks; static row or ticker | 0.5 |
| 3 | `masala-categories` | ZOFF, SoulTree | Collection blocks; layouts grid / scroller / bento; product counts; hover zoom + color wash | 1.5 |
| 4 | `masala-bestsellers` | ZOFF, Pahadi | Tabs (one per collection block) → carousel of product cards; "View all" | 1.5 |
| 5 | `masala-shop-by-dish` | ZOFF | Dish chips/tiles (dish metaobjects) → swaps product row without reload (section rendering); recipe link | 2 |
| 6 | `masala-process` | ZOFF, Catch | 4 numbered steps (blocks or metaobjects), images, optional video; scroll-linked progress line | 1 |
| 7 | `masala-story` | Pahadi, SoulTree | Editorial split, layered images with parallax, founder quote block, stat blocks (only true numbers), CTA | 1 |
| 8 | `masala-marquee` | SuperYou | Infinite ingredient/claim ticker, speed + direction settings, pause on hover | 0.5 |
| 9 | `masala-combos` | SuperYou, Pahadi | Large combo cards: what's inside, % saved, add to cart; deal-of-day block with countdown | 1.5 |
| 10 | `masala-recipes` | ZOFF, Catch | Recipe cards (metaobjects or blog), cook time, difficulty, "shop the masalas" | 1 |
| 11 | `masala-reviews` | all | Testimonial cards carousel (metaobjects) or review-app block; star rating | 1 |
| 12 | `masala-faq` | Pahadi | Accordion (blocks or faq metaobjects) + FAQPage JSON-LD | 0.5 |
| 13 | `masala-newsletter` | Forest Essentials, ZOFF | Full-width banner, Shopify customer form, success/error states, consent text | 0.5 |

### 5.14 Compose
- `templates/index.json` with all sections + dummy content and the scheme rhythm (ivory → chilli → ivory → green …)
- Style guide moves off the homepage (stays at `?view=styleguide`)

**Exit:** complete homepage on review theme; every section reorderable and editable; mobile-first verified.

**Delivered:**
- Shared: `masala-section-heading` (eyebrow, italic-accent heading, text, link, aside slot), `masala-media` (picture with mobile override + focal point, or background video), `<masala-carousel>` (scroll-snap, arrows, 01/05 counter, progress bar, dots, autoplay with pause rules, editor block select), `<masala-countdown>` (real end dates only), `masala-product-rail` snippet + section (Section Rendering helper for on-demand rails), parallax in `masala-motion.js`, `<masala-tabs>` lazy/fetched panels, global `[hidden]` rule.
- Sections: hero (slideshow, Ken Burns, progress bars + pause, swipe, product spotlight, spice-dust canvas, branded art fallback) · USP strip (row / ticker) · categories (bento / grid / carousel, counts, hover wash) · marquee (two-row solid/outline) · bestsellers (tabs, first rail inline, others fetched on demand) · shop by dish (dish metaobjects → feature card + recipe, rails fetched + cached + prefetched) · process (scroll-linked timeline, metaobjects or blocks, click-to-load video) · combos (deal card + countdown, combo cards with "what's inside" from `spice.ingredients`, real % saved, Ajax add) · story (layered parallax art, rotating badge, founder quote, stats) · recipes (recipe metaobjects carousel) · reviews (testimonials carousel, average only from non-sample reviews, @app block) · FAQ (metaobjects or blocks, JSON-LD, sticky help card) · newsletter band (customer form). Footer newsletter can hide on the homepage.
- `templates/index.json` composed in the scheme rhythm; style guide stays at `?view=styleguide`.
- Verified at 375 / 1440: tab + dish fetches, zero duplicate ids after fetches, add-to-cart from rails/combos opens the drawer; theme check 0/0. Homepage HTML 527 KB with placeholder art (≈280 KB of it disappears once real photos are uploaded); icon sprite + further weight work planned for Phase 9.

---

## Phase 6 — Shopping pages (2 weeks)

### 6.1 Product page — `sections/masala-product.liquid` (blocks) + `masala-product.js`
- Gallery: thumbnails, swipe, zoom/lightbox, video, variant-linked media
- Blocks (reorderable): title, tagline, rating, price (MRP incl. taxes), heat meter, **size cards** ("best value" label),
  **quantity bundles** (1 / 2 / 3 with savings via discounts), quantity, add to cart + buy now, free-shipping line,
  **pincode / COD check** (UI + configurable message; real check via shipping app later), trust chips,
  tabs/accordions (description, origin, how to use, ingredients & storage, lab report, FAQ), share
- Variant picker updates URL, price, media, availability, sticky bar (section rendering)
- **Sticky add-to-cart bar** on mobile
- `masala-complete-the-dish` (pairs_with metafield, checkbox bundle add-all)
- `masala-related` (product recommendations API) · recipes using this masala · reviews app block slot
- JSON-LD Product structured data
- Alternate template `product.combo.json` → "what's inside" grid + gift message (line item property)

### 6.2 Collection page — `sections/masala-collection.liquid` + `masala-facets.js`
- Banner (desktop/mobile image, intro with read more)
- **Storefront filtering** (type, price range, dish, heat, availability) — sidebar on desktop, drawer on mobile
- Sort, product count, active filter chips, clear all; Ajax updates + URL history; load more / pagination
- Empty state; FAQ / buying-guide blocks below grid

### 6.3 Cart page — `sections/masala-cart.liquid`
- Same line-item logic as drawer, free-shipping bar, note, upsell, discount display, checkout

### 6.4 Search page — `sections/masala-search.liquid`
- Results grid (products + pages + articles), filters and sort reuse collection facets, empty state

### Delivered (Phase 6)
- **Shared snippets:** `masala-cart-line`, `masala-cart-ship`, `masala-breadcrumbs` (+ JSON-LD), `masala-facets`; cart CSS shared in `assets/masala-cart.css`.
- **6.1 Product:** `masala-product` (gallery + lightbox, reorderable blocks, size cards, bundles, pincode UI, sticky bar, JSON-LD) · `masala-complete-dish` (`spice.pairs_with`, add-all) · `masala-related` (recommendations API) · `masala-product-recipes` · `product.combo.json` ("What's inside" + gift message; assigned to the 3 combo products).
- **6.2 Collection:** `masala-collection` + `masala-facets.js` (filters, sort, chips, Load more, mobile sheet).
- **6.3 Cart page:** `masala-cart` + `masala-cart-page.js`. **6.4 Search:** `masala-search` (shares filters with the collection page).
- **6.5:** unused Skeleton sections removed (`product`, `collection`, `cart`, `search`, `custom-section`); the rest (blog, article, page, 404, password, list-collections) stay until Phase 7.
- **Notes:** quantity bundles only show a saving when a % is set **and** a matching automatic discount exists in Admin · the pincode check validates format only (real serviceability = Phase 8) · filters beyond Availability/Price need to be enabled in Admin → Search & Discovery (Type, heat_level, best_for, veg) · reviews can be added through the product page's app block (Phase 8).

**Exit:** full browse → product → cart → checkout path works on mobile and desktop with dummy data.

---

## Homepage refresh (before Phase 7) ✅
- **Brand:** name is **Supernic** (set in Admin → Settings → General → Store name; the theme reads `shop.name` everywhere). Brand red `#7D0F28` = `masala_color_chilli` + scheme-1 buttons + scheme-3 background.
- **Video reels** — `sections/masala-reels.liquid` + `masala-reels.js`/`masala-reels.css`: 4–7 vertical reels per row (blocks: Shopify video, cover, caption, label, tagged product), muted autoplay only while on screen, per-reel sound toggle, `<dialog>` viewer with sound, prev/next and Add to cart. Demo clips: `dummy-data/setup-reels.mjs` (Pexels licence).
- **Newsletter:** new `layout` setting; homepage uses the slim "Compact band".
- **Footer redesign:** light scheme, "Social & apps" block (social icons + Google Play / App Store buttons that render only when a link is set), illustrated spice-farm landscape (`snippets/masala-footer-scene.liquid`, or a custom image), bottom bar on the green ground.

---

## Phase 7 — Content pages (1 week)

| Page | Build |
|---|---|
| Recipes index + detail | Metaobject templates (`metaobject/recipe.json`) or blog/article templates; hero, ingredients, steps, "add all masalas to cart" |
| Our Story / About | `page.story.json` composed from homepage sections (story, process, stats, CTA) |
| Contact | Contact form section, address/map image, WhatsApp, hours |
| FAQ | `page.faq.json` with grouped accordions + JSON-LD |
| Policies | Styled policy template wrapper |
| 404 | Branded empty state + search + bestsellers |
| Password | "Coming soon" with newsletter, brand art |
| Gift card | Styled gift card template |
| Account | Header link to Shopify's hosted customer accounts (styled via Admin branding) |

---

## Phase 8 — Apps & integrations (3 days)

- Payments: Razorpay / Shopify Payments, **COD**; prepaid incentive via discount if desired
- Shipping: Shiprocket / Delhivery; pincode serviceability → wire into PDP check
- Reviews: Judge.me (or chosen app) → app blocks on PDP, review wall data, star ratings on cards (metafield)
- WhatsApp chat/button, GST invoices, abandoned-cart flows (Shopify Email / app)
- Analytics: GA4 + Meta pixel via **Customer Events** (not theme code); Google & YouTube channel
- Every section that can host apps gets `@app` block support

---

## Phase 9 — QA, performance, accessibility (1 week)

- **Automated:** `shopify theme check` 0/0, `node --check`, JSON validity, no console errors
- **Performance (measured on mobile 4G, real pages):** LCP < 2.5 s, CLS < 0.1, INP < 200 ms; image sizes, font preload, JS per page
- **Accessibility:** keyboard-only pass, focus order, focus traps, screen reader (NVDA/VoiceOver) spot checks, AA contrast per scheme, alt text, reduced motion
- **Devices:** Android Chrome, iPhone Safari, iPad, 1440 desktop, 1920 wide
- **Commerce:** add/update/remove, sold-out variants, quantity limits, discounts, free-shipping threshold edge, COD test order, mobile checkout
- **Theme Editor stress test:** every setting, empty blocks, no images, 0/1/50 products, long titles, all 6 schemes
- **SEO:** one H1 per page, titles/meta, Product + FAQ + Organization JSON-LD, sitemap, canonical, 404s

---

## Phase 10 — Real content & launch (3–5 days + monitoring)

- [ ] Delete `demo`-tagged products; import real catalog; fill metafields + metaobjects
- [ ] Upload photography; turn **off** placeholder art; final hero/category art direction pass
- [ ] Logo, favicon, brand copy, policies, FSSAI, contact details, social links
- [ ] Payments + shipping live, taxes (prices incl. GST), domain + SSL, email sender domain
- [ ] Test orders (prepaid + COD), refund flow
- [ ] Final review on unpublished theme → **publish only with explicit approval** → remove store password
- [ ] 2 weeks monitoring: Search Console, analytics, checkout funnel, error reports, quick fixes

---

## Phase 0 — Inputs needed from the brand (deadline: week 8)

| Item | Needed by |
|---|---|
| Brand name, logo (SVG), tagline, brand story | Phase 4 (header/footer), Phase 5 (story) |
| Real product list: names, sizes, MRP, SKUs, categories, descriptions | Phase 6 |
| Photography: packshots, spice textures, dishes, process | Phase 5 / 10 |
| Compliance: FSSAI no., manufacturer address, GSTIN, policies | Phase 4 (footer), Phase 10 |
| Real reviews / testimonials | Phase 5 (reviews) |
| App choices: payments, shipping, reviews | Phase 8 |

---

## Visual direction

| Token | Value | Use |
|---|---|---|
| Brand red (chilli) | `#7D0F28` | Hero, dark sections |
| Turmeric gold | `#D99B24` | Accents, badges |
| Warm ivory | `#F7F0E4` | Light sections |
| Heritage green | `#263D2B` | Ingredient / origin sections |
| Ink | `#211B18` | Text, dark scheme |

Fraunces (headings, italic accents) + DM Sans (body), switchable in the Theme Editor.

## Premium UI rules

1. Every section has its own layout — no repeated 4-card grid.
2. Alternate schemes: ivory → chilli → ivory → green.
3. Generous whitespace (96–160 px desktop section padding).
4. Purposeful motion, one easing curve.
5. Real packshots + real food; never mix stock with product.
6. No invented reviews, certifications or claims.
