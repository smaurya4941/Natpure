# Design references — component study

Inspiration only. We take **structural and interaction patterns**, never code, copy,
imagery, logos or exact visual styling. Collected 2026-12-01 from public pages.

| Site | Status of study |
|---|---|
| zofffoods.com | Homepage, product (Jeera), collection (Whole Spices) |
| catchfoods.com | Homepage, category page (non-transactional site) |
| superyou.in | Homepage (partial), product, collection |
| juicychemistry.com | Homepage, product, collection |
| soultree.in | Homepage, product, collection |
| thepahadistory.com | Homepage, product (Masala Chai), collection |
| forestessentialsindia.com | **Blocked (403)** — use for premium *feel* only, from manual browsing |

Fonts, hex colors and radii were not visible (CSS stripped); our visual system is our own.

---

## Patterns we will adapt → where they go

| Pattern | Seen on | Masala section / component |
|---|---|---|
| Rotating announcement ticker (free delivery threshold, USPs) | ZOFF, Pahadi, SuperYou | `announcement-bar` — rotating, dismissible |
| Mega menu with category thumbnails / image tiles | ZOFF, Pahadi, Juicy | `header` mega menu with image blocks |
| Category chip row / image tiles with product counts | ZOFF, SoulTree, Juicy | `masala-categories` (grid / scroller / bento) |
| Full-bleed hero slideshow with slide counter "01/05" | ZOFF, Catch, Juicy | `masala-hero` (single cinematic or slides) |
| Trust / USP strip (icon + label) | Catch, Juicy, Pahadi, SoulTree | `masala-usp-strip` |
| Bestsellers **tabbed by category** | Pahadi | `masala-bestsellers` tabs (Blends / Ground / Whole) |
| Deal of the day + countdown | ZOFF | optional block in `masala-bestsellers` / promo section |
| **Process story**: 4 numbered steps (source → clean → cool-grind → pack) | ZOFF, Catch | `masala-process` |
| **Shop by dish** image cards / "cooking for" filter | ZOFF, Catch | `masala-shop-by-dish` + collection filter |
| Ready-to-cook spotlights with time badges ("5-minute") | ZOFF | combo / spotlight card variant |
| Combo grid with % off, bundle cards | SuperYou, Pahadi | `masala-combos` |
| Editorial brand story + founder quote + video | SoulTree, Pahadi | `masala-story` |
| Testimonials / review wall with stars | all | `masala-reviews` (real reviews only) |
| FAQ accordion on homepage + collection | Pahadi, ZOFF, SuperYou | `masala-faq` (+ FAQ schema) |
| Recipe / blog cards | ZOFF, Catch, Pahadi | `masala-recipes` |
| Newsletter + first-order offer | ZOFF, Pahadi | `masala-newsletter` (+ optional popup later) |
| 4-column footer + WhatsApp float + payment icons + "Make in India" style badges | SoulTree, Pahadi | `footer` |

### Product card anatomy (combined)
Image + **second image on hover** (Juicy) · badges: Save %, Bestseller, New, Sold out ·
descriptor line "Cumin seeds · 100 g" (ZOFF) · rating + count (ZOFF, SuperYou, Juicy) ·
benefit line / tagline (Juicy, SuperYou) · price + struck MRP · "MRP inclusive of all taxes"
(SoulTree, Juicy) · Add button → sold-out state replaces it.
**Our extras:** heat meter, pack-size pills on the card.

### Product page anatomy (combined)
- Gallery with thumbnails + zoom, video frame (ZOFF, Pahadi, Juicy)
- **Size cards** with per-size detail + "Best value" label (Pahadi)
- **Quantity bundle cards**: 1 / 2 (save 7%) / 3 (save 10%) (Pahadi)
- Free-shipping progress line (Pahadi) · COD note + **pincode check** (ZOFF)
- Add to cart + Buy now, "Prices include taxes" line
- Trust chips: lab tested, zip-lock, single ingredient (ZOFF) · secure-checkout payment row (Pahadi)
- Tabs/accordions: Description · **Origin** · How to use · Ingredients & storage · Lab results · FAQ (ZOFF, SoulTree, Juicy)
- **Ingredient cards** (SoulTree, Pahadi) · "The difference" comparison table (Pahadi)
- **"Pairs well with" checkbox bundle** (ZOFF) / "Complete your routine" (Juicy) → "Complete the dish"
- Usage calculator (ZOFF) — later / optional
- Cross-sell rail "More for your spice rack" (ZOFF) · reviews with histogram (Juicy)
- Sticky add-to-cart bar on mobile

### Collection page anatomy (combined)
Banner (desktop + mobile image) · intro copy with "Read more" · filter drawer (type, price,
**dish**, heat) · sort · product count · grid · buying guide / FAQ below grid (Pahadi, SuperYou).

### Do not copy
Catch's footer contains template placeholder contact data. No site's text, imagery,
review content or brand marks are to be reused.
