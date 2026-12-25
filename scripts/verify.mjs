import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const failures = [];

const fail = (msg) => failures.push(msg);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(DIST)) {
  console.error('dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
if (htmlFiles.length === 0) fail('No HTML files found in dist/');

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');

  if (/style="/i.test(html)) fail(`${rel}: contains inline style="" attribute`);

  const cspMatch = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  if (!cspMatch) {
    fail(`${rel}: missing CSP meta tag`);
    continue;
  }
  const csp = cspMatch[1];
  if (!csp.includes("img-src 'self'")) fail(`${rel}: CSP missing img-src 'self'`);
  if (csp.includes("img-src 'self' data:")) fail(`${rel}: CSP still allows data: in img-src`);
  if (!csp.includes('upgrade-insecure-requests')) fail(`${rel}: CSP missing upgrade-insecure-requests`);

  const scriptSrcMatch = csp.match(/script-src ([^;]+)/);
  if (!scriptSrcMatch) {
    fail(`${rel}: CSP missing script-src`);
    continue;
  }
  const pinnedHashes = new Set([...scriptSrcMatch[1].matchAll(/'sha256-([^']+)'/g)].map((m) => m[1]));

  for (const m of html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '';
    const body = m[2];
    if (attrs.includes('application/ld+json') || /\bsrc=/.test(attrs)) continue;
    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    if (!pinnedHashes.has(digest)) {
      fail(`${rel}: inline script hash ${digest} missing from CSP script-src`);
    }
  }
}

const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
let jsBytes = 0;
for (const m of indexHtml.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
  if ((m[1] || '').includes('application/ld+json')) continue;
  jsBytes += Buffer.byteLength(m[2], 'utf8');
}
if (jsBytes >= 2048) fail(`Inline JS on index.html is ${jsBytes} bytes (>= 2048 limit)`);

const astroAssets = path.join(DIST, '_astro');
if (fs.existsSync(astroAssets)) {
  const jsFiles = fs.readdirSync(astroAssets).filter((f) => f.endsWith('.js'));
  if (jsFiles.length > 0) fail(`Unexpected external JS bundles: ${jsFiles.join(', ')}`);
}

for (const token of [
  '<h1',
  'application/ld+json',
  'rel="canonical"',
  'property="og:image"',
  'name="twitter:image:alt"',
  'rel="apple-touch-icon"',
  'fetchpriority="high"',
  'aria-live="polite"',
]) {
  if (!indexHtml.includes(token)) fail(`index.html missing required marker: ${token}`);
}

for (const asset of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og.png', 'favicon.svg', 'manifest.webmanifest']) {
  if (!fs.existsSync(path.join(DIST, asset))) fail(`Missing dist/${asset}`);
}

const scanFiles = [
  ...walk(path.join(ROOT, 'src')).filter((f) => /\.(astro|ts|css|md)$/.test(f)),
  ...walk(path.join(ROOT, 'public')).filter((f) => /\.(svg|txt|webmanifest)$/.test(f)),
];
const bannedRe = /indigo-500|purple-|animate-pulse|transition:\s*all|100vh|100vw|oriel|corlet|aarush\.agx|aarush\.g_dev|kineta|lovable|splitsheet|href="#"|co-authored-by|·/i;
for (const f of scanFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  if (bannedRe.test(txt)) {
    const match = txt.match(bannedRe);
    fail(`${path.relative(ROOT, f)}: matched banned pattern "${match[0]}"`);
  }
}

const cssOnly = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
if (/#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(/.test(cssOnly)) {
  fail('src/styles/global.css contains raw hex/rgb color literal');
}

if (failures.length > 0) {
  console.error('VERIFY FAILED:');
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}

console.log(`VERIFY OK: ${htmlFiles.length} HTML files, ${jsBytes} B inline JS, 0 external JS, CSP SHA-256 hashes matched, 0 slop/leak issues.`);
