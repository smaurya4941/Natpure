# Masala Store — Shopify Theme

Fully custom Shopify Online Store 2.0 theme for a premium Indian masala brand.
Built on Shopify's [Skeleton Theme](https://github.com/Shopify/skeleton-theme) v1.0.0 with Liquid, HTML, CSS and
vanilla JavaScript. Shopify handles products, inventory, cart, checkout, payments and orders.

- Roadmap & status: [ROADMAP.md](ROADMAP.md)
- Project rules: [CLAUDE.md](CLAUDE.md)
- Reference-site component study: [docs/design-references.md](docs/design-references.md)
- Dummy catalog & store setup: [dummy-data/README.md](dummy-data/README.md)
- Data model (metafields + metaobjects): [docs/data-model.md](docs/data-model.md)

## Requirements

| Tool | Version | Check |
|---|---|---|
| Node.js | 22.12+ (have 24.x) | `node -v` |
| Git | 2.28+ | `git --version` |
| Shopify CLI | 3.x+ (have 5.x) | `shopify version` |

Recommended VS Code extension: **Shopify Liquid** (`Shopify.theme-check-vscode`).

## Store & environments

| Item | Value |
|---|---|
| Dev store | `uemdmz-e8.myshopify.com` (password protected) |
| Live theme | **Masala – Review** `#195310289260` — published on the dev store (approved 2026-12-01 while the store is password-protected) · [editor](https://uemdmz-e8.myshopify.com/admin/themes/195310289260/editor) |
| Fallback theme | Horizon (Shopify default), unpublished |
| CLI environments | `shopify.theme.toml` → `development`, `review` |
| GitHub | https://github.com/smaurya4941/Natpure (`main`) |

## Commands

```powershell
shopify theme dev -e development                 # local preview with hot reload → http://127.0.0.1:9292
shopify theme check                              # lint (must be 0 errors / 0 warnings)
shopify theme push -e review --allow-live        # update the (live) Masala theme — pull editor JSON first, below
shopify theme list -e development                # find theme IDs
```

Internal previews: style guide (homepage for now, or `/pages/contact?view=styleguide`) · data model `/pages/contact?view=data-model`.

### Before pushing to a shared theme

The Theme Editor saves JSON (`templates/*.json`, `sections/*-group.json`, `config/settings_data.json`) on the store.
Pull those first so a push doesn't overwrite editor changes:

```powershell
shopify theme pull --store uemdmz-e8.myshopify.com --theme 195310289260 `
  --only "templates/*.json" --only "sections/*-group.json" --only config/settings_data.json
git diff   # review, commit, then: shopify theme push -e review
```

> Never `shopify theme publish` without explicit approval.

## Structure

```
assets/      critical.css (reset + grid), masala-base.css (components), masala-*.js
blocks/      theme blocks (Skeleton group/text; ours later)
config/      settings_schema.json (theme settings), settings_data.json (saved values)
layout/      theme.liquid, password.liquid
locales/     en.default.json (storefront strings, masala.* keys), en.default.schema.json
sections/    page sections + header/footer groups (ours: masala-*)
snippets/    masala-tokens (design tokens), masala-product-card, masala-placeholder-art, masala-icon, meta-tags, image
templates/   JSON templates (index.json = homepage)
docs/        design references (not uploaded)
dummy-data/  demo catalog CSV + setup guide (not uploaded)
```

## Git

- `main` — Skeleton-based theme (this)
- `archive/dawn-approach` — earlier Dawn-based attempt, kept for reference only

## License

Skeleton theme code © Shopify, see `LICENSE.md`. Custom code © Masala Store.
