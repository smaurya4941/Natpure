#!/usr/bin/env node
// Builds the demo "Main menu" (handle main-menu) for the dev store so the header's
// mega menu, dropdowns and mobile drawer can be designed against real nested links.
// Idempotent: replaces the items of the existing main menu.
//
// Needs CLI store auth with navigation scopes:
//   shopify store auth -s natpure-tk1mna7j.myshopify.com --scopes read_products,write_products,read_metaobject_definitions,write_metaobject_definitions,read_metaobjects,write_metaobjects,read_files,write_files,read_online_store_navigation,write_online_store_navigation
//
// Usage: node dummy-data/setup-navigation.mjs [--dry-run]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const STORE = process.env.SHOPIFY_STORE || 'natpure-tk1mna7j.myshopify.com';
const DRY = process.argv.includes('--dry-run');
const tmp = mkdtempSync(join(tmpdir(), 'masala-nav-'));
let callNo = 0;

function gql(query, variables = {}, { mutation = false } = {}) {
  const q = join(tmp, `q${++callNo}.graphql`);
  const v = join(tmp, `v${callNo}.json`);
  writeFileSync(q, query);
  writeFileSync(v, JSON.stringify(variables));
  const args = ['store', 'execute', '-s', STORE, '--query-file', q, '--variable-file', v, '--json', '--no-input'];
  if (mutation) args.push('--allow-mutations');
  let out;
  try {
    out = execFileSync('shopify', args, { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 16 * 1024 * 1024 });
  } catch (error) {
    throw new Error(`shopify store execute failed:\n${error.stdout || ''}\n${error.stderr || error.message}`);
  }
  const json = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
  const body = json.data !== undefined || json.errors ? json : { data: json };
  if (body.errors && body.errors.length) throw new Error('GraphQL errors: ' + JSON.stringify(body.errors, null, 2));
  return body.data;
}

const data = gql(`{
  menus(first: 20) { nodes { id handle title } }
  collections(first: 50) { nodes { id handle } }
  pages(first: 20) { nodes { id handle } }
}`);

const menu = data.menus.nodes.find((m) => m.handle === 'main-menu');
if (!menu) throw new Error('main-menu not found');
const col = Object.fromEntries(data.collections.nodes.map((c) => [c.handle, c.id]));
const page = Object.fromEntries(data.pages.nodes.map((p) => [p.handle, p.id]));

const collection = (title, handle, items = []) => {
  if (!col[handle]) throw new Error(`Collection ${handle} missing — see dummy-data/README.md step 2`);
  return { title, type: 'COLLECTION', resourceId: col[handle], items };
};

const items = [
  { title: 'Shop All', type: 'CATALOG', items: [] },
  collection('Masalas', 'blended-masalas', [
    collection('Blended Masalas', 'blended-masalas'),
    collection('Ground Spices', 'ground-spices'),
    collection('Whole Spices', 'whole-spices'),
    collection('Ready to Cook', 'ready-to-cook'),
  ]),
  collection('Combos & Gifts', 'combos-gifts'),
  collection('Shop by Dish', 'dish-biryani', [
    collection('Biryani', 'dish-biryani'),
    collection('Chole', 'dish-chole'),
    collection('Paneer Tikka', 'dish-paneer-tikka'),
    collection('Dal', 'dish-dal'),
    collection('Sambar', 'dish-sambar'),
    collection('Pav Bhaji', 'dish-pav-bhaji'),
  ]),
];
if (page.contact) items.push({ title: 'Contact', type: 'PAGE', resourceId: page.contact, items: [] });

console.log(`Main menu ${menu.id}: ${items.map((i) => i.title).join(' · ')}`);
if (DRY) process.exit(0);

const result = gql(
  `mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) {
    menuUpdate(id: $id, title: $title, handle: $handle, items: $items) {
      menu { id items { title items { title } } }
      userErrors { field message }
    }
  }`,
  { id: menu.id, title: menu.title, handle: menu.handle, items },
  { mutation: true }
);
const errors = result.menuUpdate.userErrors;
if (errors.length) {
  console.error('✗', JSON.stringify(errors, null, 2));
  process.exit(1);
}
console.log('✓ Main menu updated:', JSON.stringify(result.menuUpdate.menu.items));
