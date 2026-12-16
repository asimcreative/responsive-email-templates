// Build: src/templates/*.html -> dist/*.html (brand colours applied, CSS inlined with juice)
//                             -> preview/*.html (dist rendered with Handlebars + samples/*.json)
//
//   npm run build
//
// The brand colour lives in brand.config.json. Everything else is in the templates.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import juice from 'juice';
import Handlebars from 'handlebars';
import { brandPalette, applyBrand } from './brand.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC_DIR = join(ROOT, 'src', 'templates');
export const DIST_DIR = join(ROOT, 'dist');
export const PREVIEW_DIR = join(ROOT, 'preview');
export const SAMPLES_DIR = join(ROOT, 'samples');

/** Gmail clips messages larger than about 102 KB. */
export const GMAIL_CLIP_BYTES = 102 * 1024;

export const JUICE_OPTIONS = {
  removeStyleTags: true, // plain rules are inlined, then dropped from <head>
  preserveMediaQueries: true, // responsive rules stay in <head>
  preservePseudos: true,
  applyWidthAttributes: true,
  applyHeightAttributes: false,
  applyAttributesTableElements: true, // background-color -> bgcolor, text-align -> align
  preserveImportant: false,
  resolveCSSVariables: false, // brand tokens are replaced before juice runs
  inlinePseudoElements: false,
  xmlMode: false,
};

export function readBrandConfig() {
  const config = JSON.parse(readFileSync(join(ROOT, 'brand.config.json'), 'utf8'));
  return brandPalette(config.brand);
}

export function listTemplates() {
  return readdirSync(SRC_DIR)
    .filter((f) => f.endsWith('.html'))
    .map((f) => basename(f, '.html'))
    .sort();
}

const normalise = (s) => s.replace(/\r\n/g, '\n');

export function readSource(name) {
  return normalise(readFileSync(join(SRC_DIR, `${name}.html`), 'utf8'));
}

export function readSample(name) {
  return JSON.parse(readFileSync(join(SAMPLES_DIR, `${name}.json`), 'utf8'));
}

export function inlineCss(html) {
  return juice(html, JUICE_OPTIONS);
}

export function buildDist(name, palette = readBrandConfig()) {
  const html = inlineCss(applyBrand(readSource(name), palette));
  return normalise(html).replace(/\s*$/, '\n');
}

export function renderPreview(distHtml, data) {
  // strict: a placeholder missing from the sample data throws instead of rendering blank
  return Handlebars.compile(distHtml, { strict: true })(data);
}

export function buildAll() {
  const palette = readBrandConfig();
  const out = { dist: {}, preview: {} };
  for (const name of listTemplates()) {
    const dist = buildDist(name, palette);
    out.dist[name] = dist;
    out.preview[name] = renderPreview(dist, readSample(name));
  }
  return out;
}

function main() {
  const { dist, preview } = buildAll();
  mkdirSync(DIST_DIR, { recursive: true });
  mkdirSync(PREVIEW_DIR, { recursive: true });
  for (const name of Object.keys(dist)) {
    writeFileSync(join(DIST_DIR, `${name}.html`), dist[name]);
    writeFileSync(join(PREVIEW_DIR, `${name}.html`), preview[name]);
    const kb = Buffer.byteLength(dist[name]) / 1024;
    const warn = kb * 1024 > GMAIL_CLIP_BYTES ? '  <- over the Gmail clipping limit' : '';
    console.log(`  ${name.padEnd(22)} ${kb.toFixed(1).padStart(5)} KB${warn}`);
  }
  console.log(`Built ${Object.keys(dist).length} templates into dist/ and preview/.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
