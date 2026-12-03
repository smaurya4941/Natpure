// Creates the Masala data model in the store and fills it with dummy content.
//
//   node dummy-data/setup-data-model.mjs            # apply
//   node dummy-data/setup-data-model.mjs --dry-run  # show what would happen
//   node dummy-data/setup-data-model.mjs --definitions-only
//
// Requires a one-time authorisation (opens the browser):
//   shopify store auth -s natpure-tk1mna7j.myshopify.com --scopes read_products,write_products,read_metaobject_definitions,write_metaobject_definitions,read_metaobjects,write_metaobjects,read_files,write_files
//
// Idempotent: existing definitions are kept, metaobjects are upserted by handle,
// metafields are overwritten with the dummy values. Uses `shopify store execute`.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  metaobjectDefinitions,
  productMetafieldDefinitions,
  recipes,
  dishes,
  testimonials,
  processSteps,
  faqs,
  productMetafields,
} from './data-model.mjs';

const STORE = process.env.SHOPIFY_STORE || 'natpure-tk1mna7j.myshopify.com';
const NAMESPACE = 'spice';
const DRY = process.argv.includes('--dry-run');
const DEFS_ONLY = process.argv.includes('--definitions-only');
const tmp = mkdtempSync(join(tmpdir(), 'masala-dm-'));
let callNo = 0;

// ------------------------------------------------------------------ GraphQL via Shopify CLI
function gql(query, variables = {}, { mutation = false } = {}) {
  const q = join(tmp, `q${++callNo}.graphql`);
  const v = join(tmp, `v${callNo}.json`);
  writeFileSync(q, query);
  writeFileSync(v, JSON.stringify(variables));
  const args = ['store', 'execute', '-s', STORE, '--query-file', q, '--variable-file', v, '--json', '--no-input'];
  if (mutation) args.push('--allow-mutations');
  let out;
  try {
    out = execFileSync('shopify', args, { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    throw new Error(`shopify store execute failed:\n${error.stdout || ''}\n${error.stderr || error.message}`);
  }
  const json = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
  const body = json.data !== undefined || json.errors ? json : { data: json };
  if (body.errors && body.errors.length) throw new Error('GraphQL errors: ' + JSON.stringify(body.errors, null, 2));
  return body.data;
}

const userErrors = (label, errs) => {
  if (errs && errs.length) {
    console.error(`  ✗ ${label}:`, JSON.stringify(errs));
    return true;
  }
  return false;
};

// ------------------------------------------------------------------ lookups
console.log(`Store: ${STORE}${DRY ? '  (dry run)' : ''}`);

const productIds = {};
{
  let after = null;
  do {
    const d = gql(`query($after: String) { products(first: 100, after: $after) { nodes { id handle } pageInfo { hasNextPage endCursor } } }`, { after });
    d.products.nodes.forEach((n) => (productIds[n.handle] = n.id));
    after = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null;
  } while (after);
}
const collectionIds = {};
{
  const d = gql(`{ collections(first: 250) { nodes { id handle } } }`);
  d.collections.nodes.forEach((n) => (collectionIds[n.handle] = n.id));
}
console.log(`Found ${Object.keys(productIds).length} products, ${Object.keys(collectionIds).length} collections`);

const definitionIds = {}; // type -> GID
const metaobjectIds = {}; // "type/handle" -> GID

const resolveValidations = (validations = []) =>
  validations.map((v) => {
    if (typeof v.value === 'string' && v.value.startsWith('ref:')) {
      const id = definitionIds[v.value.slice(4)];
      if (!id && !DRY) throw new Error(`Definition ${v.value} not created yet`);
      return { name: v.name, value: id || v.value };
    }
    return v;
  });

// ------------------------------------------------------------------ 1. metaobject definitions
console.log('\n1. Metaobject definitions');
for (const def of metaobjectDefinitions) {
  const existing = gql(`query($type: String!) { metaobjectDefinitionByType(type: $type) { id type fieldDefinitions { key } } }`, { type: def.type }).metaobjectDefinitionByType;
  if (existing) {
    definitionIds[def.type] = existing.id;
    const have = new Set(existing.fieldDefinitions.map((f) => f.key));
    const missing = def.fields.filter((f) => !have.has(f.key));
    if (missing.length && !DRY) {
      const d = gql(
        `mutation($id: ID!, $def: MetaobjectDefinitionUpdateInput!) { metaobjectDefinitionUpdate(id: $id, definition: $def) { userErrors { field message code } } }`,
        { id: existing.id, def: { fieldDefinitions: missing.map((f) => ({ create: { key: f.key, name: f.name, type: f.type, required: !!f.required, validations: resolveValidations(f.validations) } })) } },
        { mutation: true }
      );
      userErrors(`update ${def.type}`, d.metaobjectDefinitionUpdate.userErrors);
    }
    console.log(`  = ${def.type} exists${missing.length ? ` (+${missing.length} new fields)` : ''}`);
    continue;
  }
  if (DRY) {
    console.log(`  + would create ${def.type}`);
    definitionIds[def.type] = `gid://dry/${def.type}`;
    continue;
  }
  const input = {
    type: def.type,
    name: def.name,
    description: def.description,
    displayNameKey: def.displayNameKey,
    access: { storefront: 'PUBLIC_READ' },
    fieldDefinitions: def.fields.map((f) => ({ key: f.key, name: f.name, type: f.type, required: !!f.required, validations: resolveValidations(f.validations) })),
  };
  const d = gql(
    `mutation($def: MetaobjectDefinitionCreateInput!) { metaobjectDefinitionCreate(definition: $def) { metaobjectDefinition { id type } userErrors { field message code } } }`,
    { def: input },
    { mutation: true }
  );
  if (!userErrors(`create ${def.type}`, d.metaobjectDefinitionCreate.userErrors)) {
    definitionIds[def.type] = d.metaobjectDefinitionCreate.metaobjectDefinition.id;
    console.log(`  + ${def.type}`);
  }
}

// ------------------------------------------------------------------ 2. product metafield definitions
console.log('\n2. Product metafield definitions (namespace "spice")');
{
  const existing = new Set(
    gql(`query($ns: String!) { metafieldDefinitions(first: 100, ownerType: PRODUCT, namespace: $ns) { nodes { key } } }`, { ns: NAMESPACE }).metafieldDefinitions.nodes.map((n) => n.key)
  );
  for (const def of productMetafieldDefinitions) {
    if (existing.has(def.key)) {
      console.log(`  = spice.${def.key} exists`);
      continue;
    }
    if (DRY) {
      console.log(`  + would create spice.${def.key}`);
      continue;
    }
    const d = gql(
      `mutation($def: MetafieldDefinitionInput!) { metafieldDefinitionCreate(definition: $def) { createdDefinition { id } userErrors { field message code } } }`,
      {
        def: {
          name: def.name,
          namespace: NAMESPACE,
          key: def.key,
          type: def.type,
          description: def.description,
          ownerType: 'PRODUCT',
          validations: resolveValidations(def.validations),
          access: { storefront: 'PUBLIC_READ' },
          pin: true,
        },
      },
      { mutation: true }
    );
    if (!userErrors(`create spice.${def.key}`, d.metafieldDefinitionCreate.userErrors)) console.log(`  + spice.${def.key}`);
  }
}

if (DEFS_ONLY) {
  console.log('\nDefinitions done (--definitions-only).');
  process.exit(0);
}

// ------------------------------------------------------------------ value resolution
function resolve(value) {
  if (value === null || value === undefined) return null;
  const [kind, rest] = value.includes(':') && /^(product|products|collection|metaobject|metaobjects):/.test(value) ? [value.split(':')[0], value.slice(value.indexOf(':') + 1)] : [null, value];
  const miss = (what) => {
    console.warn(`  ! missing ${what}`);
    return undefined;
  };
  switch (kind) {
    case 'product':
      return productIds[rest] || miss(`product ${rest}`);
    case 'products': {
      const ids = rest.split(',').map((h) => productIds[h] || miss(`product ${h}`)).filter(Boolean);
      return JSON.stringify(ids);
    }
    case 'collection':
      return collectionIds[rest] || miss(`collection ${rest} (create it per dummy-data/README.md)`);
    case 'metaobject':
      return metaobjectIds[rest] || miss(`metaobject ${rest}`);
    case 'metaobjects': {
      const [type, handles] = rest.split('/');
      const ids = handles.split(',').map((h) => metaobjectIds[`${type}/${h}`] || miss(`metaobject ${type}/${h}`)).filter(Boolean);
      return JSON.stringify(ids);
    }
    default:
      return value;
  }
}

// ------------------------------------------------------------------ 3. metaobject entries
function upsertAll(type, entries) {
  console.log(`\n3. ${type}: ${entries.length} entries`);
  const chunks = [];
  for (let i = 0; i < entries.length; i += 8) chunks.push(entries.slice(i, i + 8));
  for (const chunk of chunks) {
    const vars = {};
    const defs = [];
    const body = [];
    chunk.forEach((entry, i) => {
      const fields = Object.entries(entry)
        .filter(([k]) => k !== 'handle')
        .map(([key, raw]) => ({ key, value: resolve(raw) }))
        .filter((f) => f.value !== null && f.value !== undefined);
      vars[`h${i}`] = { type, handle: entry.handle };
      vars[`m${i}`] = { fields };
      defs.push(`$h${i}: MetaobjectHandleInput!, $m${i}: MetaobjectUpsertInput!`);
      body.push(`u${i}: metaobjectUpsert(handle: $h${i}, metaobject: $m${i}) { metaobject { id handle } userErrors { field message code } }`);
    });
    if (DRY) {
      chunk.forEach((e) => console.log(`  ~ would upsert ${type}/${e.handle}`));
      chunk.forEach((e) => (metaobjectIds[`${type}/${e.handle}`] = `gid://dry/${type}/${e.handle}`));
      continue;
    }
    const d = gql(`mutation(${defs.join(', ')}) { ${body.join('\n')} }`, vars, { mutation: true });
    chunk.forEach((entry, i) => {
      const r = d[`u${i}`];
      if (!userErrors(`${type}/${entry.handle}`, r.userErrors)) {
        metaobjectIds[`${type}/${entry.handle}`] = r.metaobject.id;
        console.log(`  ✓ ${type}/${entry.handle}`);
      }
    });
  }
}

upsertAll('recipe', recipes);
upsertAll('dish', dishes);
upsertAll('testimonial', testimonials);
upsertAll('process_step', processSteps);
upsertAll('faq', faqs);

// ------------------------------------------------------------------ 4. product metafields
console.log(`\n4. Product metafields`);
const typeOf = Object.fromEntries(productMetafieldDefinitions.map((d) => [d.key, d.type]));
const sets = [];
for (const p of productMetafields) {
  const ownerId = productIds[p.handle];
  if (!ownerId) {
    console.warn(`  ! product ${p.handle} not in store — import dummy-data/products.csv first`);
    continue;
  }
  for (const [key, raw] of Object.entries(p.fields)) {
    const value = resolve(raw);
    if (value === null || value === undefined || value === '[]') continue;
    sets.push({ ownerId, namespace: NAMESPACE, key, type: typeOf[key], value });
  }
}
for (let i = 0; i < sets.length; i += 25) {
  const chunk = sets.slice(i, i + 25);
  if (DRY) {
    console.log(`  ~ would set ${chunk.length} metafields`);
    continue;
  }
  const d = gql(
    `mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { metafields { id } userErrors { field message code } } }`,
    { m: chunk },
    { mutation: true }
  );
  if (!userErrors(`metafieldsSet batch ${i / 25 + 1}`, d.metafieldsSet.userErrors)) console.log(`  ✓ ${chunk.length} metafields`);
}

console.log('\nDone.');
