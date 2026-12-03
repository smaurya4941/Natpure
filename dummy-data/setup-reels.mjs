#!/usr/bin/env node
// Demo reels for the homepage "Video reels" section — free Pexels-licence stock
// clips (https://www.pexels.com/license/, commercial use, no attribution needed).
// Each clip is downloaded (or read from --dir) and sent to Shopify Files through
// a staged upload, then the script waits until Shopify has processed it.
// Replace with the brand's own reels before launch (Theme editor → Video reels).
// Note: newer Pexels files are fragmented MP4s whose header says "0 s"; Shopify
// rejects those (VIDEO_MIN_DURATION_ERROR). Re-mux them (e.g. `ffmpeg -i in.mp4
// -c copy -movflags +faststart out.mp4`) or patch the header durations, then
// pass the folder with --dir.
//
// Usage: node dummy-data/setup-reels.mjs [--dir <folder with reel-1.mp4 …>] [--dry-run]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const STORE = process.env.SHOPIFY_STORE || 'natpure-tk1mna7j.myshopify.com';
const DRY = process.argv.includes('--dry-run');
const dirIndex = process.argv.indexOf('--dir');
const DIR = dirIndex > -1 ? process.argv[dirIndex + 1] : null;
const tmp = mkdtempSync(join(tmpdir(), 'masala-reels-'));
let callNo = 0;

// Pexels video id → width of the rendition to fetch
const REELS = [
  { id: 40801686, w: 540, alt: 'Whole spices sizzling in hot oil' },
  { id: 30044755, w: 720, alt: 'Vegetable curry simmering' },
  { id: 35429678, w: 540, alt: 'Spice and herb bazaar' },
  { id: 37490601, w: 720, alt: 'Spicy curry cooking in a pan' },
  { id: 39668996, w: 720, alt: 'Dried spices at an outdoor market' },
  { id: 5742192, w: 720, alt: 'Cinnamon sticks and star anise' },
  { id: 40528535, w: 540, alt: 'Curry cooking in a rich red sauce' },
];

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

async function bytesFor(reel, index) {
  const local = DIR && join(DIR, `reel-${index + 1}.mp4`);
  if (local && existsSync(local)) return readFileSync(local);
  const response = await fetch(`https://www.pexels.com/download/video/${reel.id}/?w=${reel.w}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' },
    redirect: 'follow',
  });
  if (!response.ok) throw new Error(`download failed ${response.status} for Pexels video ${reel.id}`);
  return Buffer.from(await response.arrayBuffer());
}

const results = [];
for (const [index, reel] of REELS.entries()) {
  const filename = `masala-demo-reel-${index + 1}.mp4`;
  const existing = gql(`query($q: String!) { files(first: 1, query: $q) { nodes { id fileStatus } } }`, { q: `filename:${filename}` }).files.nodes;
  if (existing.length && existing[0].fileStatus !== 'FAILED') {
    console.log(`  = ${filename}: already uploaded (${existing[0].fileStatus})`);
    results.push(filename);
    continue;
  }
  if (existing.length && !DRY) {
    // A failed upload blocks the filename — remove it and try again
    gql(`mutation($ids: [ID!]!) { fileDelete(fileIds: $ids) { deletedFileIds userErrors { message } } }`, { ids: [existing[0].id] }, { mutation: true });
    console.log(`  - ${filename}: removed failed upload`);
    await sleep(3000);
  }
  if (DRY) {
    console.log(`  + ${filename}: Pexels ${reel.id}`);
    continue;
  }
  const bytes = await bytesFor(reel, index);
  const target = gql(
    `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
    { input: [{ resource: 'VIDEO', filename, mimeType: 'video/mp4', httpMethod: 'POST', fileSize: String(bytes.length) }] },
    { mutation: true }
  ).stagedUploadsCreate;
  if (target.userErrors.length) throw new Error('stagedUploadsCreate: ' + JSON.stringify(target.userErrors));
  const t = target.stagedTargets[0];
  const form = new FormData();
  t.parameters.forEach((p) => form.append(p.name, p.value));
  form.append('file', new Blob([bytes], { type: 'video/mp4' }), filename);
  const upload = await fetch(t.url, { method: 'POST', body: form });
  if (!upload.ok) throw new Error(`staged upload failed ${upload.status}: ${await upload.text()}`);

  const created = gql(
    `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id fileStatus } userErrors { field message } } }`,
    { files: [{ originalSource: t.resourceUrl, contentType: 'VIDEO', alt: reel.alt, filename }] },
    { mutation: true }
  ).fileCreate;
  if (created.userErrors.length) throw new Error('fileCreate: ' + JSON.stringify(created.userErrors));
  console.log(`  + ${filename}: uploaded (${(bytes.length / 1e6).toFixed(1)} MB), processing…`);
  results.push(filename);
}

// Wait for Shopify's transcoding so the theme gets mp4 sources
for (let attempt = 0; attempt < 40 && !DRY; attempt += 1) {
  const nodes = gql(`{ files(first: 20, query: "filename:masala-demo-reel*") { nodes { ... on Video { filename fileStatus } } } }`).files.nodes;
  const pending = nodes.filter((n) => !['READY', 'FAILED'].includes(n.fileStatus));
  if (!pending.length) break;
  console.log(`  … waiting for ${pending.length} video(s)`);
  await sleep(15000);
}

console.log('\nTheme setting values (Video reels → Reel → Video):');
results.forEach((name) => console.log(`  shopify://files/videos/${name}`));
