import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brandPalette, applyBrand, contrast, parseHex, mix, CARD_LIGHT, CARD_DARK } from '../scripts/brand.mjs';

test('parseHex accepts 3 and 6 digit colours, with or without #', () => {
  assert.deepEqual(parseHex('#4f46e5'), [79, 70, 229]);
  assert.deepEqual(parseHex('fff'), [255, 255, 255]);
  assert.throws(() => parseHex('indigo'), /Invalid brand colour/);
  assert.throws(() => parseHex('#12345'), /Invalid brand colour/);
});

test('contrast matches known WCAG values', () => {
  assert.equal(contrast('#000000', '#ffffff').toFixed(0), '21');
  assert.equal(contrast('#ffffff', '#ffffff'), 1);
  assert.equal(contrast('#767676', '#ffffff').toFixed(2), '4.54');
});

test('mix blends towards the second colour', () => {
  assert.equal(mix('#000000', '#ffffff', 0), '#000000');
  assert.equal(mix('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
});

// Light, dark, saturated and awkward mid-tones: every one must stay readable.
for (const brand of ['#4f46e5', '#0f766e', '#facc15', '#22d3ee', '#e11d48', '#111827', '#ffffff', '#8b5cf6', '#16a34a']) {
  test(`palette for ${brand} meets WCAG AA`, () => {
    const p = brandPalette(brand);
    assert.ok(contrast(p['brand-button'], p['brand-text']) >= 4.5, 'button text');
    assert.ok(contrast(p['brand-ink'], CARD_LIGHT) >= 4.5, 'links on white');
    assert.ok(contrast(p['brand-on-dark'], CARD_DARK) >= 4.5, 'links on the dark card');
    assert.ok(contrast(p['brand-ink'], p['brand-soft']) >= 4.5, 'badge text on tint');
    assert.ok(contrast(p['brand-on-dark'], p['brand-soft-dark']) >= 4.5, 'badge text on dark tint');
  });
}

test('the button keeps the exact brand colour when it is already readable', () => {
  assert.equal(brandPalette('#4f46e5')['brand-button'], '#4f46e5');
  assert.equal(brandPalette('#facc15')['brand-button'], '#facc15');
  assert.notEqual(brandPalette('#8b5cf6')['brand-button'], '#8b5cf6');
});

test('button text picks the better of white and near-black', () => {
  assert.equal(brandPalette('#4f46e5')['brand-text'], '#ffffff');
  assert.equal(brandPalette('#facc15')['brand-text'], '#111827');
});

test('applyBrand replaces known tokens and rejects unknown ones', () => {
  const p = brandPalette('#4f46e5');
  assert.equal(applyBrand('a { color: var(--brand-ink); }', p), `a { color: ${p['brand-ink']}; }`);
  assert.throws(() => applyBrand('var(--brand-nope)', p), /Unknown brand token/);
});
