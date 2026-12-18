import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SRC_DIR } from '../scripts/build.mjs';
import { contrast } from '../scripts/brand.mjs';

// The fixed (non-brand) text colours must stay readable on every background
// they can sit on, in light and in dark mode (WCAG AA: 4.5:1 for normal text).
// Every template shares one style block, so one template is enough.
const html = readFileSync(join(SRC_DIR, 'order-confirmation.html'), 'utf8');
const [light, dark] = [
  html.slice(0, html.indexOf('@media (prefers-color-scheme: dark)')),
  html.slice(html.indexOf('@media (prefers-color-scheme: dark)')),
];

function colour(css, selector, property) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = new RegExp(`(?:^|[\\s,])${escaped}(?=[\\s,{])[^{]*\\{([^}]*)\\}`, 'm').exec(css);
  assert.ok(rule, `no rule for ${selector}`);
  const value = new RegExp(`(?:^|[;\\s])${property}:\\s*(#[0-9a-fA-F]{6})`).exec(rule[1]);
  assert.ok(value, `no ${property} in the ${selector} rule`);
  return value[1];
}

for (const [mode, css] of [['light', light], ['dark', dark]]) {
  const backgrounds = ['.bg-page', '.bg-card', '.bg-subtle'].map((s) => [s, colour(css, s, 'background-color')]);
  for (const text of ['.t-main', '.t-body', '.t-muted', '.footer-link']) {
    test(`${mode} mode: ${text} has at least 4.5:1 contrast on every background`, () => {
      const fg = colour(css, text, 'color');
      for (const [name, bg] of backgrounds) {
        const ratio = contrast(fg, bg);
        assert.ok(ratio >= 4.5, `${text} ${fg} on ${name} ${bg} is ${ratio.toFixed(2)}:1`);
      }
    });
  }
}
