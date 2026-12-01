# CLAUDE.md — Masala Store theme

Fully custom Shopify OS 2.0 theme for a premium Indian masala brand.
Base: **Shopify Skeleton Theme v1.0.0** (minimal starter) — every visible component is our own code.
Roadmap & status: `ROADMAP.md` · Setup & commands: `README.md` · Reference study: `docs/design-references.md`.

## Stack (fixed)

Liquid · HTML · CSS custom properties · vanilla JS (custom elements) · Shopify Ajax Cart API · Shopify CLI.
No React/Next/headless, no npm runtime dependencies, no build step, no third-party JS libraries unless approved.

## Architecture

- `layout/theme.liquid` → `snippets/masala-tokens.liquid` (fonts, color schemes, tokens) → `assets/critical.css`
  (reset, root type, section grid) → `assets/masala-base.css` (components). Global JS: `masala-cart.js`, `masala-motion.js`.
- 1rem = 10px (html font-size 62.5%).
- Color schemes: `settings.color_schemes` → classes `.color-scheme-N`; variables are RGB triplets:
  `rgb(var(--color-foreground))`, `rgba(var(--color-foreground), .6)`, also `--color-background`, `--color-button`,
  `--color-button-text`, `--color-link`. Brand accents: `--masala-chilli|turmeric|ivory|green|ink`.
- Sections: `.shopify-section` is a 3-column grid (Skeleton pattern). Children sit in the centre column;
  `.masala-section`, `.masala-full` and `.full-width` span the full viewport.
- Cart: `window.MasalaCart.add/change/get` → emits `masala:cart:change` {cart, source, item}; updates `[data-cart-count]`.
  Forms: wrap `{% form 'product' %}` in `<masala-product-form>`.
- Naming: our files/classes/elements use the `masala-` prefix. Skeleton's bare sections (header, footer,
  product, collection, cart, search…) get replaced phase by phase.
- Strings: `locales/en.default.json` → `masala.*` keys. Schema labels may be plain English.
- O2 Farms (`D:\O2-farms`) is a sibling project on the same base — read-only reference, reuse sparingly.

## Rules

- Everything visible must be editable in the Theme Editor: schema settings, blocks, presets, `color_scheme` setting.
- Use real Shopify objects (product, collection, variant, metafields, metaobjects). Never hardcode product data.
- Dummy catalog lives in `dummy-data/` (imported into the store), not in theme code.
- Section-specific CSS: `{% stylesheet %}` or a section asset loaded from the section; JS `defer`, only where used.
- Images: `image_url` + `image_tag` with `widths`/`sizes`; width/height set; lazy below the fold; hero `fetchpriority: 'high'`.
- Accessibility: semantic headings, keyboard-operable controls, visible focus, AA contrast, `prefers-reduced-motion`.
- Reference sites are inspiration only — no copied code, copy, images or brand marks.
- No fake buttons, invented reviews, certifications or health claims.

## Checks before saying "done"

```
shopify theme check          # must stay at 0 errors / 0 warnings
node --check assets/*.js
```
Then verify in `shopify theme dev -e development` at 375px and 1440px.

## Never

- Publish to the live theme without explicit approval. Exception (approved 2026-12-01): on the password-protected
  dev store `uemdmz-e8`, "Masala – Review" #195310289260 is live and may be updated with `shopify theme push -e review --allow-live`.
  This approval ends when the store password is removed or for any other store — ask again then.
- Push without first pulling Theme Editor JSON changes (see README).
- Commit secrets or `.shopify/`.
