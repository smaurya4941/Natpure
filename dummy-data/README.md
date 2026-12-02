# Dummy data — dev store setup

Placeholder catalog so the UI can be designed and wired to **real Shopify objects**
before the real products exist. Not uploaded with the theme (`.shopifyignore`).

Everything here is tagged `demo` → delete it all later with
**Products → filter Tagged with `demo` → select all → Delete**.

## 1. Import products

1. Regenerate if you edited the list: `node dummy-data/generate-products-csv.mjs`
2. Shopify Admin → **Products → Import** → choose `dummy-data/products.csv`
3. Leave "Overwrite products with matching handles" checked when re-importing.

Result: 22 products, 39 variants (pack sizes as `Size` option), INR prices, 100 stock each.
Some variants have a compare-at price so sale badges can be designed.

No images yet — Phase 2 adds branded placeholder art in the theme so cards still look finished.
Real packshots replace them later via Admin (no code change).

## 2. Create smart collections

**Products → Collections → Create collection → Smart (automated)**, condition *Product tag is equal to*:

| Collection title | Handle | Condition |
|---|---|---|
| Whole Spices | `whole-spices` | tag = `cat:whole` |
| Ground Spices | `ground-spices` | tag = `cat:ground` |
| Blended Masalas | `blended-masalas` | tag = `cat:blend` |
| Ready to Cook | `ready-to-cook` | tag = `cat:ready` |
| Combos & Gifts | `combos-gifts` | tag = `cat:combo` |
| Bestsellers | `bestsellers` | tag = `bestseller` |
| New Arrivals | `new-arrivals` | tag = `new` |

Dish collections (used by "What are you cooking today?" until the `dish` metaobject lands in Phase 3):

| Title | Handle | Condition |
|---|---|---|
| For Biryani | `dish-biryani` | tag = `dish:biryani` |
| For Chole | `dish-chole` | tag = `dish:chole` |
| For Paneer Tikka | `dish-paneer-tikka` | tag = `dish:paneer-tikka` |
| For Dal | `dish-dal` | tag = `dish:dal` |
| For Sambar | `dish-sambar` | tag = `dish:sambar` |
| For Pav Bhaji | `dish-pav-bhaji` | tag = `dish:pav-bhaji` |
| Everyday Sabzi | `dish-sabzi` | tag = `dish:sabzi` |

## 3. Navigation

Automated: `node dummy-data/setup-navigation.mjs` (replaces the Main menu items; needs CLI auth with
`read_online_store_navigation,write_online_store_navigation` added to the scopes in `setup-data-model.mjs`).
The header's Mega menu blocks match the titles **Shop All** and **Masalas**.

Or by hand — **Content → Menus → Main menu**:

```
Shop All            /collections/all
Masalas             /collections/blended-masalas
  ├ Blended Masalas /collections/blended-masalas
  ├ Ground Spices   /collections/ground-spices
  ├ Whole Spices    /collections/whole-spices
  └ Ready to Cook   /collections/ready-to-cook
Combos & Gifts      /collections/combos-gifts
Shop by Dish        /collections/dish-biryani
  ├ Biryani / Chole / Paneer Tikka / Dal / Sambar / Pav Bhaji
Contact             /pages/contact      (Our Story comes in Phase 7)
```

**Footer menu**: Search, Contact, Shipping Policy, Refund Policy, Privacy Policy, Terms of Service.
Settings → Policies → use Shopify's templates as placeholders.

## 4. Store settings for realistic UI

- Settings → Markets: India, currency **INR**
- Settings → Taxes: prices include tax (Indian MRP convention)
- Online Store → Preferences: keep the password page on during development

## Tag conventions

| Tag | Meaning |
|---|---|
| `demo` | Dummy product — delete before launch |
| `cat:whole/ground/blend/ready/combo` | Category |
| `dish:<handle>` | Used in that dish |
| `heat:1`–`heat:5` | Heat level (moves to `spice.heat_level` metafield in Phase 3) |
| `bestseller`, `new` | Merchandising badges |

## Demo photography

`node dummy-data/setup-images.mjs` (idempotent; `--dry-run` to preview) adds free
[Unsplash-licence](https://unsplash.com/license) stock photos via staged uploads
(trial stores cannot import from external URLs):

- every `demo` product: main spice photo + dish photo (hover image)
- collection images (categories, menus, dish collections)
- `image` on dish, recipe and process_step metaobjects
- files `masala-demo-hero-1..3`, `story-main`, `story-accent`, `newsletter` used by `templates/index.json`

All alt texts say "Demo photo (Unsplash) — replace with product photography".
Before launch: replace with real packshots (Products), delete files named `masala-demo-*`
(Content → Files) and pick real images for the homepage sections in the Theme Editor.
