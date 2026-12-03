#!/usr/bin/env node
// Demo photography for the dev store — free Unsplash-licence stock photos
// (https://unsplash.com/license). Each photo is downloaded and sent to Shopify
// through a staged upload (trial stores cannot import from external URLs).
// Replace with real packshots before launch (Admin → Products / Content → Files).
//
//  1. Products: 1–2 images each (main spice shot + dish shot as hover image).
//     Skips products that already have media.
//  2. Files: uploads named demo images (masala-demo-*.jpg) for metaobjects and
//     theme sections. Skips files that already exist.
//  3. Metaobjects: sets `image` on dish, recipe and process_step entries.
//  4. Collections: sets a collection image where none exists.
//  5. Prints the shopify://shop_images/… values for templates/index.json.
//
// Usage: node dummy-data/setup-images.mjs [--dry-run] [--limit N]   (N = max products this run)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const STORE = process.env.SHOPIFY_STORE || 'natpure-tk1mna7j.myshopify.com';
const DRY = process.argv.includes('--dry-run');
const limitIndex = process.argv.indexOf('--limit');
const LIMIT = limitIndex > -1 ? Number(process.argv[limitIndex + 1]) : Infinity;
const tmp = mkdtempSync(join(tmpdir(), 'masala-img-'));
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- photo library
const P = {
  turmeric: '1768729340164-7d83fe18384d',
  turmericStir: '1781773338964-bc0e969d2973',
  chilliSpoon: '1577563717655-919fc57789b4',
  corianderBowl: '1603122612817-2fe0e0631a93',
  cuminScoops: '1773869910193-c7ae23145ac9',
  cuminSpoon: '1587493053604-f943541023aa',
  spicesWhite: '1596040033229-a9821ebd058d',
  garamPowder: '1591465001551-2340b4ea3296',
  pepper: '1777483997189-9d934b0f177d',
  cinnamonDark: '1765117849007-10692cb39068',
  cinnamon: '1758657996518-e67bd328854e',
  cardamom: '1642255486695-a52c59347cfa',
  spiceTray: '1771541897176-44a3e01dc484',
  spiceHeaps: '1635355995448-77b02d33621d',
  marketSacks: '1791752056295-adf10e36dde8',
  marketTags: '1769614596747-860600b5f2f1',
  spiceTins: '1742748912566-b2f1851e6021',
  jarsShelf: '1757802261964-a8e03ed98981',
  chilliPaste: '1692302756206-3dd7506cb8f0',
  curryBowl: '1586981116101-0eca06efc516',
  biryani: '1631515243349-e0cb75fb8d3a',
  chole: '1788602564560-9bcbf0f9acb6',
  paneerTikka: '1793093399980-78c115de8377',
  paneerSkewers: '1788843304145-bec146aa83c5',
  dal: '1626500154744-e4b394ffea16',
  lentilBowls: '1668337624325-e49fd5bf1446',
  pavBhaji: '1753357303396-704b5abe8945',
  okra: '1788621138183-dda1ef14b032',
  southBowls: '1767114915989-c6ab3c8fc42e',
  grinding: '1768729340804-dd94f6dd612e',
  handsChilli: '1631161574786-3594659c0e47',
  chilliesDark: '1600854938874-e00b730dbef1',
  cookingPan: '1601226809600-3f43ad5356cf',
};
const url = (key, { w = 1600, h, crop = true } = {}) => {
  const params = new URLSearchParams({ w: String(w), q: '80', fm: 'jpg', auto: 'format' });
  if (h && crop) {
    params.set('h', String(h));
    params.set('fit', 'crop');
  }
  return `https://images.unsplash.com/photo-${P[key]}?${params}`;
};

// Product handle → [main, hover]
const PRODUCTS = {
  'turmeric-powder': ['turmeric', 'turmericStir'],
  'kashmiri-red-chilli-powder': ['chilliSpoon', 'chilliesDark'],
  'coriander-powder': ['corianderBowl', 'spicesWhite'],
  'cumin-powder': ['cuminSpoon', 'cuminScoops'],
  'cumin-seeds': ['cuminScoops', 'cuminSpoon'],
  'garam-masala': ['garamPowder', 'spicesWhite'],
  'black-pepper': ['pepper', 'spicesWhite'],
  'cinnamon-sticks': ['cinnamon', 'cinnamonDark'],
  'green-cardamom': ['cardamom', 'spiceTray'],
  'biryani-masala': ['spiceTins', 'biryani'],
  'chole-masala': ['spiceHeaps', 'chole'],
  'paneer-tikka-masala': ['turmericStir', 'paneerTikka'],
  'pav-bhaji-masala': ['marketTags', 'pavBhaji'],
  'sambar-powder': ['marketSacks', 'southBowls'],
  'chaat-masala': ['spiceTray', 'spicesWhite'],
  'kitchen-king-masala': ['spicesWhite', 'cookingPan'],
  'kolhapuri-masala': ['chilliesDark', 'curryBowl'],
  'rajma-masala-mix': ['cinnamonDark', 'curryBowl'],
  'butter-chicken-paste': ['chilliPaste', 'curryBowl'],
  'starter-spice-kit': ['spiceTray', 'spiceTins'],
  'biryani-lovers-box': ['spiceTins', 'biryani'],
  'festive-gift-box': ['spiceHeaps', 'marketSacks'],
};

// Named files (metaobjects + theme sections): key → [photo, width, height?]
const FILES = {
  'dish-biryani': ['biryani', 1400, 1400],
  'dish-chole': ['chole', 1400, 1400],
  'dish-paneer-tikka': ['paneerTikka', 1400, 1400],
  'dish-dal': ['dal', 1400, 1400],
  'dish-sambar': ['southBowls', 1400, 1400],
  'dish-pav-bhaji': ['pavBhaji', 1400, 1400],
  'dish-sabzi': ['okra', 1400, 1400],
  'recipe-dum-biryani': ['biryani', 1400, 1050],
  'recipe-pindi-chole': ['chole', 1400, 1050],
  'recipe-paneer-tikka': ['paneerSkewers', 1400, 1050],
  'recipe-dal-tadka': ['dal', 1400, 1050],
  'recipe-temple-sambar': ['curryBowl', 1400, 1050],
  'recipe-mumbai-pav-bhaji': ['pavBhaji', 1400, 1050],
  'step-source': ['handsChilli', 1200, 900],
  'step-clean': ['lentilBowls', 1200, 900],
  'step-grind': ['grinding', 1200, 900],
  'step-pack': ['jarsShelf', 1200, 900],
  'hero-1': ['spiceTins', 2400],
  'hero-2': ['biryani', 2400],
  'hero-3': ['spiceTray', 2400],
  'story-main': ['marketTags', 1400, 1750],
  'story-accent': ['grinding', 900, 900],
  'newsletter': ['cinnamonDark', 2400],
};
const METAOBJECT_IMAGES = {
  dish: { biryani: 'dish-biryani', chole: 'dish-chole', 'paneer-tikka': 'dish-paneer-tikka', dal: 'dish-dal', sambar: 'dish-sambar', 'pav-bhaji': 'dish-pav-bhaji', sabzi: 'dish-sabzi' },
  recipe: { 'dum-biryani': 'recipe-dum-biryani', 'pindi-chole': 'recipe-pindi-chole', 'paneer-tikka': 'recipe-paneer-tikka', 'dal-tadka': 'recipe-dal-tadka', 'temple-sambar': 'recipe-temple-sambar', 'mumbai-pav-bhaji': 'recipe-mumbai-pav-bhaji' },
  process_step: { source: 'step-source', clean: 'step-clean', grind: 'step-grind', pack: 'step-pack' },
};
const ALT = 'Demo photo (Unsplash) — replace with product photography';

// Collection handle → photo (portrait 4:5, used by category tiles and menus)
const COLLECTIONS = {
  'blended-masalas': 'spiceTins',
  'ground-spices': 'spiceHeaps',
  'whole-spices': 'marketSacks',
  'ready-to-cook': 'chilliPaste',
  'combos-gifts': 'spiceTray',
  bestsellers: 'garamPowder',
  'new-arrivals': 'turmericStir',
  'dish-biryani': 'biryani',
  'dish-chole': 'chole',
  'dish-paneer-tikka': 'paneerTikka',
  'dish-dal': 'dal',
  'dish-sambar': 'southBowls',
  'dish-pav-bhaji': 'pavBhaji',
  'dish-sabzi': 'okra',
};

// ---------------------------------------------------------------- staged upload
const staged = new Map();
async function stage(photoKey, w, h, filename) {
  const source = url(photoKey, { w, h });
  const cacheKey = `${source}|${filename}`;
  if (staged.has(cacheKey)) return staged.get(cacheKey);
  const response = await fetch(source);
  if (!response.ok) throw new Error(`download failed ${response.status}: ${source}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const target = gql(
    `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
    { input: [{ resource: 'IMAGE', filename, mimeType: 'image/jpeg', httpMethod: 'POST', fileSize: String(bytes.length) }] },
    { mutation: true }
  ).stagedUploadsCreate;
  if (target.userErrors.length) throw new Error('stagedUploadsCreate: ' + JSON.stringify(target.userErrors));
  const t = target.stagedTargets[0];
  const form = new FormData();
  t.parameters.forEach((p) => form.append(p.name, p.value));
  form.append('file', new Blob([bytes], { type: 'image/jpeg' }), filename);
  const upload = await fetch(t.url, { method: 'POST', body: form });
  if (!upload.ok) throw new Error(`staged upload failed ${upload.status}: ${await upload.text()}`);
  staged.set(cacheKey, t.resourceUrl);
  return t.resourceUrl;
}

// ---------------------------------------------------------------- 1. products
const products = gql(`{ products(first: 100, query: "tag:demo") { nodes { id handle title media(first: 1) { nodes { id } } } } }`).products.nodes;
console.log(`Products: ${products.length}`);
let done = 0;
for (const p of products) {
  if (done >= LIMIT) break;
  const pick = PRODUCTS[p.handle];
  if (!pick) {
    console.log(`  - ${p.handle}: no mapping, skipped`);
    continue;
  }
  if (p.media.nodes.length) {
    console.log(`  = ${p.handle}: already has media`);
    continue;
  }
  if (DRY) {
    console.log(`  + ${p.handle}: ${pick.join(', ')}`);
    continue;
  }
  done += 1;
  const media = [];
  for (const [i, key] of pick.entries()) {
    media.push({
      originalSource: await stage(key, 1600, 2000, `masala-demo-${p.handle}-${i + 1}.jpg`),
      mediaContentType: 'IMAGE',
      alt: i === 0 ? `${p.title} — ${ALT}` : `${p.title} in use — ${ALT}`,
    });
  }
  const res = gql(
    `mutation($id: ID!, $media: [CreateMediaInput!]!) { productCreateMedia(productId: $id, media: $media) { media { id } mediaUserErrors { field message } } }`,
    { id: p.id, media },
    { mutation: true }
  ).productCreateMedia;
  if (res.mediaUserErrors.length) console.error(`  ✗ ${p.handle}`, JSON.stringify(res.mediaUserErrors));
  else console.log(`  + ${p.handle}: ${res.media.length} images`);
}

// ---------------------------------------------------------------- 2. files
const existing = gql(`{ files(first: 100, query: "filename:masala-demo-*") { nodes { id ... on MediaImage { image { url } } } } }`).files.nodes;
const byName = {};
existing.forEach((f) => {
  const name = f.image && f.image.url ? f.image.url.split('/').pop().split('?')[0] : null;
  if (name) byName[name.replace(/(_[0-9a-f-]{8,})?\.(jpe?g|png|webp)$/i, '')] = f;
});
const fileIds = {};
const toCreate = [];
for (const [key, [photo, w, h]] of Object.entries(FILES)) {
  const name = `masala-demo-${key}`;
  if (byName[name]) {
    fileIds[key] = byName[name].id;
    continue;
  }
  toCreate.push({ key, photo, w, h, filename: `${name}.jpg` });
}
console.log(`Files: ${Object.keys(fileIds).length} existing, ${toCreate.length} to create`);
if (!DRY && toCreate.length && LIMIT === Infinity) {
  for (const c of toCreate) {
    c.input = { originalSource: await stage(c.photo, c.w, c.h, c.filename), contentType: 'IMAGE', alt: ALT, filename: c.filename };
  }
  for (let i = 0; i < toCreate.length; i += 10) {
    const chunk = toCreate.slice(i, i + 10);
    const res = gql(
      `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id } userErrors { field message } } }`,
      { files: chunk.map((c) => c.input) },
      { mutation: true }
    ).fileCreate;
    if (res.userErrors.length) console.error('  ✗ fileCreate', JSON.stringify(res.userErrors));
    res.files.forEach((f, n) => (fileIds[chunk[n].key] = f.id));
  }
}

// Wait until files are processed, then read their final URLs.
let ready = {};
for (let attempt = 0; attempt < 20 && !DRY; attempt += 1) {
  const nodes = gql(`query($ids: [ID!]!) { nodes(ids: $ids) { id ... on MediaImage { fileStatus image { url } } } }`, { ids: Object.values(fileIds) }).nodes;
  ready = {};
  nodes.forEach((n) => {
    if (n && n.fileStatus === 'READY' && n.image) ready[n.id] = n.image.url;
  });
  const failed = nodes.filter((n) => n && n.fileStatus === 'FAILED');
  if (failed.length) console.error('  ✗ failed files:', failed.map((f) => f.id).join(', '));
  if (Object.keys(ready).length + failed.length >= nodes.length) break;
  await sleep(3000);
}

// ---------------------------------------------------------------- 3. metaobjects
for (const [type, map] of Object.entries(METAOBJECT_IMAGES)) {
  const entries = gql(`query($type: String!) { metaobjects(type: $type, first: 50) { nodes { id handle } } }`, { type }).metaobjects.nodes;
  for (const entry of entries) {
    const key = map[entry.handle];
    const fileId = key && fileIds[key];
    if (!fileId) continue;
    if (DRY) {
      console.log(`  ~ ${type}/${entry.handle} ← ${key}`);
      continue;
    }
    const res = gql(
      `mutation($id: ID!, $fields: [MetaobjectFieldInput!]!) { metaobjectUpdate(id: $id, metaobject: { fields: $fields }) { metaobject { id } userErrors { field message } } }`,
      { id: entry.id, fields: [{ key: 'image', value: fileId }] },
      { mutation: true }
    ).metaobjectUpdate;
    if (res.userErrors.length) console.error(`  ✗ ${type}/${entry.handle}`, JSON.stringify(res.userErrors));
    else console.log(`  ✓ ${type}/${entry.handle}`);
  }
}

// ---------------------------------------------------------------- 4. collections
const collections = gql(`{ collections(first: 50) { nodes { id handle title image { url } } } }`).collections.nodes;
for (const c of collections) {
  const photo = COLLECTIONS[c.handle];
  if (!photo) continue;
  if (c.image) {
    console.log(`  = collection ${c.handle}: has image`);
    continue;
  }
  if (DRY) {
    console.log(`  ~ collection ${c.handle} ← ${photo}`);
    continue;
  }
  const src = await stage(photo, 1600, 2000, `masala-demo-collection-${c.handle}.jpg`);
  const res = gql(
    `mutation($input: CollectionInput!) { collectionUpdate(input: $input) { collection { id } userErrors { field message } } }`,
    { input: { id: c.id, image: { src, altText: `${c.title} — ${ALT}` } } },
    { mutation: true }
  ).collectionUpdate;
  if (res.userErrors.length) console.error(`  ✗ collection ${c.handle}`, JSON.stringify(res.userErrors));
  else console.log(`  ✓ collection ${c.handle}`);
}

// ---------------------------------------------------------------- 5. theme values
const themeKeys = ['hero-1', 'hero-2', 'hero-3', 'story-main', 'story-accent', 'newsletter'];
const theme = {};
themeKeys.forEach((key) => {
  const u = ready[fileIds[key]];
  if (u) theme[key] = `shopify://shop_images/${u.split('/').pop().split('?')[0]}`;
});
console.log('THEME_IMAGES ' + JSON.stringify(theme));
