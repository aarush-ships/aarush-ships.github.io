import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const failures = [];
const fail = (msg) => failures.push(msg);

const PROJECT_SLUGS = [
  'folio',
  'circuitforge',
  'mcpfort',
  'cloneaudit',
  'branchaudit',
  'Split-sheet',
  'loopguard',
  'monofocus',
  'monoalarm',
  'crate-pro',
  'crate',
  'jlc-lint',
  'LocalTally',
  'vole',
  'shrinkjet',
  'partigo',
];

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

  if (/\sstyle="/i.test(html)) fail(`${rel}: contains inline style="" attribute`);
  if (/<style[\s>]/i.test(html)) fail(`${rel}: contains inline <style> tag`);

  const cspMatch = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  if (!cspMatch) {
    fail(`${rel}: missing CSP meta tag`);
    continue;
  }
  const csp = cspMatch[1];
  if (!csp.includes("img-src 'self'")) fail(`${rel}: CSP missing img-src 'self'`);
  if (csp.includes("img-src 'self' data:")) fail(`${rel}: CSP allows data: in img-src`);
  if (!csp.includes('upgrade-insecure-requests')) fail(`${rel}: CSP missing upgrade-insecure-requests`);

  const scriptSrcMatch = csp.match(/script-src ([^;]+)/);
  if (!scriptSrcMatch) {
    fail(`${rel}: CSP missing script-src`);
    continue;
  }
  const pinnedHashes = new Set([...scriptSrcMatch[1].matchAll(/'sha256-([^']+)'/g)].map((m) => m[1]));
  let scriptCount = 0;

  for (const m of html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '';
    const body = m[2];
    if (attrs.includes('application/ld+json') || /\bsrc=/.test(attrs)) continue;
    scriptCount += 1;
    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    if (!pinnedHashes.has(digest)) {
      fail(`${rel}: inline script hash ${digest} missing from CSP script-src`);
    }
  }
  if (scriptCount !== 2) {
    fail(`${rel}: expected 2 inline executable scripts, found ${scriptCount}`);
  }

  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
    const tag = m[0];
    if (!/rel="[^"]*\bnoopener\b[^"]*"/i.test(tag) || !/rel="[^"]*\bnoreferrer\b[^"]*"/i.test(tag)) {
      fail(`${rel}: target="_blank" link missing rel="noopener noreferrer": ${tag}`);
    }
  }
}

const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

for (const slug of PROJECT_SLUGS) {
  const expected = `href="https://aarush-ships.github.io/${slug}/"`;
  if (!indexHtml.includes(expected)) {
    fail(`dist/index.html missing same-origin project link: ${expected}`);
  }
}

for (const marker of [
  '<h1',
  'application/ld+json',
  '"@type":"SoftwareSourceCode"',
  'rel="canonical"',
  'property="og:image"',
  'name="twitter:image:alt"',
  'rel="apple-touch-icon" sizes="180x180"',
  'fetchpriority="high"',
  'data-status-live',
]) {
  if (!indexHtml.includes(marker)) fail(`dist/index.html missing marker: ${marker}`);
}

let jsBytes = 0;
for (const m of indexHtml.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
  if ((m[1] || '').includes('application/ld+json')) continue;
  jsBytes += Buffer.byteLength(m[2], 'utf8');
}

const astroAssets = path.join(DIST, '_astro');
if (fs.existsSync(astroAssets)) {
  const jsFiles = fs.readdirSync(astroAssets).filter((f) => f.endsWith('.js'));
  if (jsFiles.length > 0) fail(`Unexpected external JS bundles: ${jsFiles.join(', ')}`);
}

for (const asset of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og.png', 'favicon.svg', 'manifest.webmanifest']) {
  if (!fs.existsSync(path.join(DIST, asset))) fail(`Missing dist/${asset}`);
}

const excludedRe = /oriel|corlet|aarush\.agx|aarush\.g_dev|kineta|lovable|gptengineer|antigravity|indigo-500|purple-|animate-pulse|transition:\s*all|100vh|100vw|splitsheet|href="#"|co-authored-by|·/i;
const scanTargets = [
  path.join(DIST, 'index.html'),
  ...walk(path.join(ROOT, 'src')).filter((f) => /\.(astro|ts|css|md)$/.test(f)),
  ...walk(path.join(ROOT, 'public')).filter((f) => /\.(svg|txt|webmanifest)$/.test(f)),
];
for (const f of scanTargets) {
  const txt = fs.readFileSync(f, 'utf8');
  const m = txt.match(excludedRe);
  if (m) fail(`${path.relative(ROOT, f)}: matched excluded pattern "${m[0]}"`);
}

const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
if (/#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(/.test(globalCss)) {
  fail('src/styles/global.css contains raw hex/rgb color literal');
}

if (failures.length > 0) {
  console.error('VERIFY FAILED:');
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}

console.log(`VERIFY OK: ${htmlFiles.length} HTML files, 16/16 same-origin links, ${jsBytes} B inline JS, 0 external JS, CSP SHA-256 hashes matched, 0 slop/leak issues.`);
