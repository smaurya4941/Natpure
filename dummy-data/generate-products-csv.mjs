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

const VENDOR = 'Demo Masala Co.';

// sizes: [label, grams, price, compareAt|null]
const S = (g, price, compare = null) => [`${g}g`, g, price, compare];

const products = [
  // ---- Ground spices
  { handle: 'turmeric-powder', title: 'Turmeric Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Erode, Tamil Nadu',
    tagline: 'Golden, earthy and bright', dishes: ['dal', 'sabzi'], badges: ['bestseller'],
    sizes: [S(100, 65), S(200, 120), S(500, 280, 320)] },
  { handle: 'kashmiri-red-chilli-powder', title: 'Kashmiri Red Chilli Powder', type: 'Ground Spices', cat: 'ground', heat: 2, origin: 'Kashmir',
    tagline: 'Deep colour, gentle heat', dishes: ['paneer-tikka', 'chole', 'biryani'], badges: ['bestseller'],
    sizes: [S(100, 95), S(200, 180), S(500, 420, 480)] },
  { handle: 'coriander-powder', title: 'Coriander Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Rajasthan',
    tagline: 'Citrusy, warm and fresh-ground', dishes: ['sabzi', 'dal'], badges: [],
    sizes: [S(100, 55), S(200, 100), S(500, 230)] },
  { handle: 'cumin-powder', title: 'Roasted Cumin Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Gujarat',
    tagline: 'Smoky, nutty, slow-roasted', dishes: ['dal', 'chole'], badges: ['new'],
    sizes: [S(100, 85), S(200, 160)] },

  // ---- Whole spices
  { handle: 'cumin-seeds', title: 'Cumin Seeds (Jeera)', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Unjha, Gujarat',
    tagline: 'The tadka essential', dishes: ['dal', 'biryani'], badges: [],
    sizes: [S(100, 75), S(200, 140), S(500, 330)] },
  { handle: 'green-cardamom', title: 'Green Cardamom', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Idukki, Kerala',
    tagline: 'Bold pods, floral aroma', dishes: ['biryani'], badges: ['bestseller'],
    sizes: [S(50, 220), S(100, 420, 460)] },
  { handle: 'black-pepper', title: 'Tellicherry Black Pepper', type: 'Whole Spices', cat: 'whole', heat: 3, origin: 'Malabar, Kerala',
    tagline: 'Big, bold and piney', dishes: ['sambar'], badges: [],
    sizes: [S(100, 160), S(200, 300)] },
  { handle: 'cinnamon-sticks', title: 'Cinnamon Sticks', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Kerala',
    tagline: 'Sweet, woody warmth', dishes: ['biryani'], badges: [],
    sizes: [S(50, 110), S(100, 200)] },

  // ---- Blended masalas
  { handle: 'garam-masala', title: 'Royal Garam Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Fourteen spices, one finishing touch', dishes: ['chole', 'paneer-tikka', 'sabzi'], badges: ['bestseller'],
    sizes: [S(100, 120), S(200, 220, 250)] },
  { handle: 'biryani-masala', title: 'Dum Biryani Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Layered, fragrant, celebratory', dishes: ['biryani'], badges: ['bestseller'],
    sizes: [S(100, 130), S(200, 240)] },
  { handle: 'chole-masala', title: 'Pindi Chole Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Dark, tangy, Punjabi-style', dishes: ['chole'], badges: [],
    sizes: [S(100, 110), S(200, 200)] },
  { handle: 'kitchen-king-masala', title: 'Kitchen King Masala', type: 'Blended Masalas', cat: 'blend', heat: 2, origin: 'House blend',
    tagline: 'The everyday all-rounder', dishes: ['sabzi', 'paneer-tikka'], badges: [],
    sizes: [S(100, 105), S(200, 195)] },
  { handle: 'paneer-tikka-masala', title: 'Paneer Tikka Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Smoky tandoor flavour at home', dishes: ['paneer-tikka'], badges: ['new'],
    sizes: [S(100, 125)] },
  { handle: 'sambar-powder', title: 'Temple Sambar Powder', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'Tamil Nadu',
    tagline: 'Roasted lentils, curry leaf, chilli', dishes: ['sambar'], badges: [],
    sizes: [S(100, 95), S(200, 175)] },
  { handle: 'pav-bhaji-masala', title: 'Mumbai Pav Bhaji Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'Mumbai',
    tagline: 'Street-side buttery tang', dishes: ['pav-bhaji'], badges: [],
    sizes: [S(100, 99)] },
  { handle: 'chaat-masala', title: 'Tangy Chaat Masala', type: 'Blended Masalas', cat: 'blend', heat: 2, origin: 'House blend',
    tagline: 'Black salt, amchur, zing', dishes: ['pav-bhaji'], badges: [],
    sizes: [S(100, 85)] },
  { handle: 'kolhapuri-masala', title: 'Kolhapuri Masala', type: 'Blended Masalas', cat: 'blend', heat: 5, origin: 'Kolhapur, Maharashtra',
    tagline: 'Fiery, for the brave', dishes: ['sabzi'], badges: ['new'],
    sizes: [S(100, 115)] },

  // ---- Ready to cook
  { handle: 'butter-chicken-paste', title: 'Butter Chicken Gravy Mix', type: 'Ready to Cook', cat: 'ready', heat: 2, origin: 'House recipe',
    tagline: 'Restaurant gravy in 20 minutes', dishes: ['paneer-tikka'], badges: [],
    sizes: [S(80, 89)] },
  { handle: 'rajma-masala-mix', title: 'Rajma Masala Mix', type: 'Ready to Cook', cat: 'ready', heat: 2, origin: 'House recipe',
    tagline: 'Sunday rajma-chawal, sorted', dishes: ['dal'], badges: [],
    sizes: [S(80, 79)] },

  // ---- Combos & gifts (single variant)
  { handle: 'starter-spice-kit', title: 'Starter Spice Kit — Set of 4', type: 'Combos & Gifts', cat: 'combo', heat: 2, origin: 'Assorted',
    tagline: 'Turmeric, chilli, coriander, garam masala', dishes: [], badges: ['bestseller'],
    sizes: [['Default Title', 400, 349, 400]] },
  { handle: 'biryani-lovers-box', title: "Biryani Lover's Box", type: 'Combos & Gifts', cat: 'combo', heat: 3, origin: 'Assorted',
    tagline: 'Everything for the perfect dum', dishes: ['biryani'], badges: [],
    sizes: [['Default Title', 450, 549, 650]] },
  { handle: 'festive-gift-box', title: 'Festive Heritage Gift Box', type: 'Combos & Gifts', cat: 'combo', heat: 2, origin: 'Assorted',
    tagline: 'Eight signature spices in a keepsake box', dishes: [], badges: ['new'],
    sizes: [['Default Title', 800, 1299, 1499]] },
];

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
