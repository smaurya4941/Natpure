// Generates dummy-data/products.csv in Shopify's product import format.
// Run from the project root:  node dummy-data/generate-products-csv.mjs
//
// DUMMY DATA ONLY — names, prices and descriptions are placeholders until the
// real catalog arrives. Every product is tagged `demo` so it can be bulk-deleted.
//
// Tag conventions (used for smart collections now, metafields from Phase 3):
//   cat:<whole|ground|blend|ready|combo>   collection membership
//   dish:<handle>                          shop-by-dish mapping
//   heat:<1-5>                             heat meter
//   bestseller | new                       merchandising badges

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { VENDOR, products } from './catalog.mjs';

const COLUMNS = [
  'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Type', 'Tags', 'Published',
  'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams',
  'Variant Inventory Tracker', 'Variant Inventory Qty', 'Variant Inventory Policy',
  'Variant Fulfillment Service', 'Variant Price', 'Variant Compare At Price',
  'Variant Requires Shipping', 'Variant Taxable', 'Variant Weight Unit',
  'Image Src', 'Image Position', 'Image Alt Text', 'Gift Card',
  'SEO Title', 'SEO Description', 'Status',
];

const esc = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const body = (p) =>
  `<p><strong>${p.tagline}.</strong></p>` +
  `<p>Placeholder description for ${p.title}. Replace with real product copy, ingredients and usage before launch.</p>` +
  `<p><em>Origin (demo): ${p.origin}</em></p>`;

const rows = [];
for (const p of products) {
  const tags = ['demo', `cat:${p.cat}`, `heat:${p.heat}`, ...p.dishes.map((d) => `dish:${d}`), ...p.badges].join(', ');
  const single = p.sizes.length === 1 && p.sizes[0][0] === 'Default Title';

  p.sizes.forEach(([label, grams, price, compare], i) => {
    const first = i === 0;
    const sku = `DEMO-${p.handle.toUpperCase().slice(0, 18)}-${single ? 'STD' : label.toUpperCase()}`;
    const row = {
      Handle: p.handle,
      Title: first ? p.title : '',
      'Body (HTML)': first ? body(p) : '',
      Vendor: first ? VENDOR : '',
      Type: first ? p.type : '',
      Tags: first ? tags : '',
      Published: first ? 'TRUE' : '',
      'Option1 Name': first ? (single ? 'Title' : 'Size') : '',
      'Option1 Value': label,
      'Variant SKU': sku,
      'Variant Grams': grams,
      'Variant Inventory Tracker': 'shopify',
      'Variant Inventory Qty': 100,
      'Variant Inventory Policy': 'deny',
      'Variant Fulfillment Service': 'manual',
      'Variant Price': price.toFixed(2),
      'Variant Compare At Price': compare ? compare.toFixed(2) : '',
      'Variant Requires Shipping': 'TRUE',
      'Variant Taxable': 'TRUE',
      'Variant Weight Unit': 'g',
      'Image Src': '',
      'Image Position': '',
      'Image Alt Text': '',
      'Gift Card': first ? 'FALSE' : '',
      'SEO Title': first ? `${p.title} | Demo Masala Co.` : '',
      'SEO Description': first ? `${p.tagline}. Demo product.` : '',
      Status: first ? 'active' : '',
    };
    rows.push(COLUMNS.map((c) => esc(row[c])).join(','));
  });
}

const out = join(dirname(fileURLToPath(import.meta.url)), 'products.csv');
writeFileSync(out, [COLUMNS.join(','), ...rows].join('\n') + '\n', 'utf8');
console.log(`Wrote ${products.length} products / ${rows.length} variant rows -> ${out}`);
