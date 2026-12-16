// dist/ and preview/ must be exactly what the build produces from src/ today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildAll, readSample, GMAIL_CLIP_BYTES, DIST_DIR, PREVIEW_DIR } from '../scripts/build.mjs';
import { ROOT, listTemplates, read, listDir, placeholders, sampleKeys, distHtml } from './helpers.js';

const names = listTemplates();
const built = buildAll();

test('there are between 8 and 12 templates', () => {
  assert.ok(names.length >= 8 && names.length <= 12, `found ${names.length}`);
});

for (const name of names) {
  test(`${name}: dist is in sync with src (run "npm run build" if this fails)`, () => {
    const file = join(DIST_DIR, `${name}.html`);
    assert.ok(existsSync(file), `missing dist/${name}.html`);
    assert.equal(read(file), built.dist[name]);
  });

  test(`${name}: preview is in sync with dist and samples`, () => {
    const file = join(PREVIEW_DIR, `${name}.html`);
    assert.ok(existsSync(file), `missing preview/${name}.html`);
    assert.equal(read(file), built.preview[name]);
  });

  test(`${name}: preview has no unrendered placeholders`, () => {
    assert.doesNotMatch(built.preview[name], /\{\{|\}\}/);
  });

  test(`${name}: sample data matches the placeholders exactly`, () => {
    const used = placeholders(distHtml(name));
    const given = sampleKeys(readSample(name));
    assert.deepEqual(given.filter((k) => !used.includes(k)), [], 'sample keys the template never reads');
    assert.deepEqual(used.filter((k) => !given.includes(k)), [], 'placeholders missing from the sample');
  });

  test(`${name}: stays under the Gmail clipping limit`, () => {
    const bytes = Buffer.byteLength(built.dist[name]);
    assert.ok(bytes < GMAIL_CLIP_BYTES, `${bytes} bytes`);
  });
}

test('no stray files in dist/ or preview/', () => {
  const expected = names.map((n) => `${n}.html`).sort();
  assert.deepEqual(listDir('dist').sort(), expected);
  assert.deepEqual(listDir('preview').filter((f) => f.endsWith('.html')).sort(), expected);
  assert.deepEqual(listDir('samples').sort(), names.map((n) => `${n}.json`).sort());
});

test('every preview image exists locally', () => {
  for (const name of names) {
    for (const [, src] of built.preview[name].matchAll(/<img[^>]+src="([^"]+)"/g)) {
      assert.ok(existsSync(join(ROOT, 'preview', src)), `${name}: ${src}`);
    }
  }
});
