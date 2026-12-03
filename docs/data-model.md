# Data model — metafields & metaobjects

The theme reads product details, dishes, recipes, testimonials, process steps and FAQs from
Shopify **metafields** and **metaobjects**, so all of it is edited in Shopify Admin — no code.

| Where it shows | Data |
|---|---|
| Product card | `spice.heat_level` (chilli meter), `spice.tagline`, `spice.veg` (green mark) |
| Product details tabs | `spice.*` — overview facts, ingredients (chips), how to use (numbered), storage, lab report, "Perfect for" dishes |
| "What are you cooking today?" | `dish` metaobjects → their collection |
| Recipes | `recipe` metaobjects → masalas used |
| Process story | `process_step` metaobjects |
| Reviews | `testimonial` metaobjects (**Sample** label when `is_sample` is on) |
| FAQ | `faq` metaobjects (+ FAQ structured data for Google) |

Live preview of everything: **`/pages/contact?view=data-model`** (template `page.data-model.json`).

---

## 1. Product metafields — namespace `spice`

| Key | Name in Admin | Type | Notes |
|---|---|---|---|
| `heat_level` | Heat level | Integer, min 1, max 5 | 1 Mild · 2 Gentle · 3 Medium · 4 Hot · 5 Fiery |
| `tagline` | Tagline | Single line text | One short line under the title on cards |
| `origin` | Origin | Single line text | e.g. "Erode, Tamil Nadu" |
| `ingredients` | Ingredients | Rich text | Use a **bulleted list** → shown as chips |
| `how_to_use` | How to use | Rich text | Use a **numbered list** → shown as numbered steps |
| `shelf_life` | Shelf life | Single line text | e.g. "12 months from packing" |
| `storage` | Storage | Single line text | |
| `veg` | Vegetarian | True or false | Shows the green vegetarian mark |
| `pairs_with` | Pairs well with | Product (list) | Drives the "Complete the dish" section on the product page |
| `lab_report` | Lab report | File | PDF or image; adds a "Lab report" tab with download |
| `dishes` | Perfect for (dishes) | Metaobject (list) → Dish | "Perfect for" chips |

Fallbacks while data is missing: heat reads the `heat:N` tag; tagline reads the bold first line of the description.

## 2. Metaobject definitions

All definitions: **Storefront access ON** (needed for the theme).

**Recipe** (`recipe`) — display name: Title
| Key | Type |
|---|---|
| `title` | Single line text (required) |
| `image` | File (images) |
| `summary` | Multi-line text |
| `cook_time` | Integer (minutes) |
| `serves` | Integer |
| `difficulty` | Single line text, choices: Easy / Medium / Hard |
| `ingredients` | Rich text |
| `steps` | Rich text (numbered list) |
| `masalas` | Product (list) |

**Dish** (`dish`) — display name: Name
| Key | Type |
|---|---|
| `name` | Single line text (required) |
| `image` | File (images) — optional; without it an illustration in the accent colour is shown |
| `description` | Multi-line text |
| `accent` | Color |
| `collection` | Collection |
| `recipe` | Metaobject → Recipe |

**Testimonial** (`testimonial`) — display name: Customer name
| Key | Type |
|---|---|
| `quote` | Multi-line text (required) |
| `name` | Single line text (required) |
| `city` | Single line text |
| `rating` | Integer 1–5 |
| `product` | Product |
| `is_sample` | True or false — **turn off only for genuine reviews** |

**Process step** (`process_step`) — display name: Title
| Key | Type |
|---|---|
| `step_number` | Integer (required) |
| `title` | Single line text (required) |
| `text` | Multi-line text |
| `image` | File (images) |

**FAQ** (`faq`) — display name: Question
| Key | Type |
|---|---|
| `question` | Single line text (required) |
| `answer` | Rich text (required) |
| `group` | Single line text, choices: Orders & delivery / Products / Payments & returns |
| `sort` | Integer |

Display order: Shopify returns metaobjects sorted by **handle**. Process steps are ordered by `step_number` and FAQs by `sort` (snippet `masala-sort-metaobjects`); other types show alphabetically by handle.

---

## 3. Setup — option A: script (recommended, ~2 minutes)

Creates every definition above and fills them with the dummy content from `dummy-data/data-model.mjs`.
Safe to re-run: existing definitions are kept, entries are updated by handle.

```powershell
# one-time: authorise CLI store commands (a browser window asks you to approve)
shopify store auth -s natpure-tk1mna7j.myshopify.com --scopes read_products,write_products,read_metaobject_definitions,write_metaobject_definitions,read_metaobjects,write_metaobjects,read_files,write_files

node dummy-data/setup-data-model.mjs --dry-run   # preview
node dummy-data/setup-data-model.mjs             # apply
```

Prerequisites: products imported (`dummy-data/products.csv`) and the dish collections created (`dummy-data/README.md`).

## 4. Setup — option B: by hand in Shopify Admin

### 4.1 Metaobject definitions (do Recipe first — Dish references it)
1. **Settings → Custom data → Metaobject definitions → Add definition**.
2. Name: `Recipe` → Shopify fills Type `recipe`. Check the type matches the tables above exactly.
3. **Add field** for each row of the table (choose the type; for choices use *Validations → Limit to preset choices*;
   for product/collection/metaobject references pick the matching reference type; tick *List of …* where it says "(list)").
4. Under **Access**: turn **Storefronts** on.
5. **Display name**: choose the field marked above. **Save**.
6. Repeat for Dish, Testimonial, Process step, FAQ.

### 4.2 Product metafield definitions
1. **Settings → Custom data → Products → Add definition**.
2. Name `Heat level`, **Namespace and key** `spice.heat_level`, type *Integer*, validations min 1 / max 5. Save.
3. Repeat for each row in section 1 (always namespace `spice`). Pin them so they appear on product pages.

### 4.3 Entries
- **Content → Metaobjects → Recipe → Add entry** (etc.) and fill the fields. Use the dummy text in
  `dummy-data/data-model.mjs` as a starting point.
- **Products → (product) → Metafields** section at the bottom → fill the `spice` fields.

---

## 5. Using the data in Liquid

```liquid
{{ product.metafields.spice.tagline.value }}
{{ product.metafields.spice.ingredients | metafield_tag }}           {%- # rich text -%}
{% for p in product.metafields.spice.pairs_with.value %}…{% endfor %}

{% for dish in shop.metaobjects.dish.values %}
  {{ dish.name.value }} → {{ dish.collection.value.url }}
{% endfor %}
{% assign recipe = shop.metaobjects.recipe['dum-biryani'] %}
```

Snippets: `masala-product-details`, `masala-heat-meter`, `masala-veg-mark`, `masala-dish-card`,
`masala-recipe-card`, `masala-testimonial-card`, `masala-process-step`, `masala-faq`
(styles in `assets/masala-content.css`, tabs in `assets/masala-tabs.js`).

## 6. Replacing dummy data before launch

- Delete testimonial entries with **Sample** on, add genuine reviews only (or connect a reviews app).
- Rewrite process steps and FAQs with true, verifiable statements.
- Fill real `spice.*` values per product; upload lab reports if you have them.
- Re-check dish ↔ collection links after the real catalogue is imported.
