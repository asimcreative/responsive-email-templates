// Every placeholder a template reads must be documented in the README.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ROOT, listTemplates, read, distHtml, placeholders, SHARED } from './helpers.js';

const readme = read(join(ROOT, 'README.md'));

/** Text of the "### ..." section whose body names dist/<name>.html, up to the next heading. */
function section(predicate) {
  const parts = readme.split(/^(?=#{2,3} )/m);
  return parts.find(predicate) || '';
}

test('README links the live demo', () => {
  assert.match(readme, /https:\/\/asimcreative\.github\.io\/responsive-email-templates\//);
});

test('shared placeholders are documented once', () => {
  const shared = section((s) => s.startsWith('### Shared placeholders'));
  assert.ok(shared, 'missing "### Shared placeholders" section');
  for (const key of SHARED) assert.ok(shared.includes(`\`${key}\``), `shared placeholder ${key}`);
});

for (const name of listTemplates()) {
  test(`${name}: listed in the templates table`, () => {
    assert.ok(readme.includes(`(dist/${name}.html)`));
    assert.ok(readme.includes(`(preview/${name}.html)`));
  });

  test(`${name}: every placeholder is documented in its README section`, () => {
    const body = section((s) => s.startsWith('### ') && s.includes(`\`dist/${name}.html\``));
    assert.ok(body, `no README section mentions \`dist/${name}.html\``);
    const missing = placeholders(distHtml(name)).filter((key) => !SHARED.includes(key) && !body.includes(`\`${key}\``));
    assert.deepEqual(missing, [], `undocumented placeholders in ${name}`);
  });
}

test('README and gallery do not overclaim, and recommend real-client testing', () => {
  const gallery = read(join(ROOT, 'index.html'));
  const pkg = read(join(ROOT, 'package.json'));
  for (const [name, text] of [['README.md', readme], ['index.html', gallery], ['package.json', pkg]]) {
    assert.doesNotMatch(text, /production[- ]ready|bulletproof|outlook-safe/i, `${name} overclaims`);
  }
  assert.match(readme, /not\*\* been tested in real email clients/);
  assert.match(readme, /Litmus/);
  assert.match(readme, /Email on Acid/);
});
