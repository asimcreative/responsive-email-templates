// The GitHub Pages gallery must link every template and load nothing from other hosts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listTemplates, read, load } from './helpers.js';

const pages = ['index.html', 'viewer.html'];

test('the gallery shows and links every template', () => {
  const $ = load(read(join(ROOT, 'index.html')));
  for (const name of listTemplates()) {
    assert.equal($(`iframe[src="preview/${name}.html"]`).length, 1, `${name}: thumbnail`);
    for (const href of [`preview/${name}.html`, `dist/${name}.html`, `src/templates/${name}.html`, `viewer.html?t=${name}`]) {
      assert.ok($(`a[href="${href}"]`).length >= 1, `${name}: link to ${href}`);
    }
  }
  $('iframe').each((_, el) => assert.ok($(el).attr('title'), 'iframes need a title'));
});

test('the viewer lists every template', () => {
  const $ = load(read(join(ROOT, 'viewer.html')));
  const options = $('#template option').map((_, el) => $(el).attr('value')).get().sort();
  assert.deepEqual(options, listTemplates());
});

for (const page of pages) {
  test(`${page}: has title, description, lang and viewport`, () => {
    const $ = load(read(join(ROOT, page)));
    assert.ok($('html').attr('lang'));
    assert.ok($('title').text().trim());
    assert.ok(($('meta[name="description"]').attr('content') || '').length > 50);
    assert.match($('meta[name="viewport"]').attr('content') || '', /width=device-width/);
  });

  test(`${page}: every local link and asset exists, nothing loads from another host`, () => {
    const $ = load(read(join(ROOT, page)));
    $('[src], link[href]').each((_, el) => {
      if ($(el).attr('rel') === 'canonical') return; // a canonical URL is not loaded
      const url = $(el).attr('src') || $(el).attr('href');
      assert.doesNotMatch(url, /^(https?:)?\/\//, `external resource ${url}`);
    });
    $('[href], [src]').each((_, el) => {
      const url = $(el).attr('href') || $(el).attr('src');
      if (/^(https?:|mailto:|#)/.test(url)) return;
      const file = url.split(/[?#]/)[0];
      assert.ok(existsSync(join(ROOT, file)), `${page}: broken link ${url}`);
      assert.doesNotMatch(url, /^\//, `${page}: use relative paths for GitHub Pages (${url})`);
    });
  });
}
