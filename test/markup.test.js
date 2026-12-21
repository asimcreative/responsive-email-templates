// Email-client safety and accessibility checks, run on both src/ and dist/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listTemplates, srcHtml, distHtml, load } from './helpers.js';

const URL_OK = /^(\{\{[a-z_.]+\}\}|mailto:\{\{[a-z_.]+\}\})/;

for (const name of listTemplates()) {
  for (const [kind, html] of [['src', srcHtml(name)], ['dist', distHtml(name)]]) {
    const $ = load(html);
    const label = `${name} (${kind})`;

    test(`${label}: has lang, charset, viewport, colour-scheme metas and a title`, () => {
      assert.match($('html').attr('lang') || '', /^[a-z]{2}(-[A-Za-z]{2})?$/);
      assert.ok($('meta[charset]').length === 1);
      assert.match($('meta[name="viewport"]').attr('content') || '', /width=device-width/);
      assert.equal($('meta[name="color-scheme"]').attr('content'), 'light dark');
      assert.equal($('meta[name="supported-color-schemes"]').attr('content'), 'light dark');
      assert.ok($('title').text().trim().length > 0);
      assert.equal($('[role="article"]').attr('lang'), $('html').attr('lang'));
    });

    test(`${label}: has a non-empty hidden preheader as the first thing in the body`, () => {
      const pre = $('.preheader');
      assert.equal(pre.length, 1);
      const text = pre.text().replace(/[\s͏‌ ]+/g, ' ').trim();
      assert.ok(text.length >= 15, `preheader too short: "${text}"`);
      assert.ok(text.length <= 160, 'preheader text is longer than inboxes show');
      assert.ok(pre.is('[role="article"] > :first-child'), 'preheader should come first');
      if (kind === 'dist') assert.match(pre.attr('style') || '', /display:\s*none/);
    });

    test(`${label}: layout tables use role="presentation"; data tables have scoped headers`, () => {
      $('table').each((_, el) => {
        const t = $(el);
        if (t.attr('role') === 'presentation') return;
        assert.ok(t.find('th[scope]').length > 0, `table without role="presentation" or <th scope>: ${$.html(el).slice(0, 120)}`);
        assert.ok(t.find('caption').length === 1, 'data tables need a <caption>');
      });
      // Outlook ghost tables live in conditional comments; check those too.
      for (const [ghost] of html.matchAll(/<!--\[if mso\]>.*?<!\[endif\]-->/gs)) {
        for (const [tag] of ghost.matchAll(/<table[^>]*>/g)) assert.match(tag, /role="presentation"/);
      }
    });

    test(`${label}: no external CSS, JavaScript, fonts or forms`, () => {
      assert.equal($('script').length, 0, '<script>');
      assert.equal($('link').length, 0, '<link>');
      assert.equal($('iframe, form, object, embed').length, 0);
      assert.doesNotMatch(html, /@import|@font-face|url\(/i);
      assert.doesNotMatch(html, /javascript:/i);
      assert.doesNotMatch(html, /\son[a-z]+\s*=/i, "inline event handlers");
    });

    test(`${label}: every link and image source is a placeholder`, () => {
      $('[href], [src]').each((_, el) => {
        const url = $(el).attr('href') ?? $(el).attr('src');
        assert.match(url, URL_OK, `hard-coded URL "${url}"`);
      });
    });

    test(`${label}: every image has alt text and a width`, () => {
      $('img').each((_, el) => {
        const img = $(el);
        assert.ok(img.attr('alt') !== undefined, `missing alt: ${$.html(el)}`);
        assert.ok(img.attr('alt').trim().length > 0, `empty alt on a content image: ${$.html(el)}`);
        assert.match(img.attr('width') || '', /^\d+$/, `missing width: ${$.html(el)}`);
      });
    });

    test(`${label}: buttons are padded table cells with a fallback background`, () => {
      const buttons = $('a.btn, a.btn2');
      assert.ok(buttons.length >= 1, 'no call-to-action button');
      buttons.each((_, el) => {
        const cell = $(el).parent();
        assert.ok(cell.is('td.btn-cell, td.btn2-cell'), 'button link must sit directly in its cell');
        if (kind === 'dist' && cell.is('.btn-cell')) {
          assert.match(cell.attr('bgcolor') || '', /^#[0-9a-f]{6}$/, 'bgcolor attribute for clients that drop CSS');
          assert.match(cell.attr('style') || '', /mso-padding-alt/);
        }
        assert.ok($(el).text().trim().length > 2, 'button needs a text label');
      });
    });

    test(`${label}: links have readable text`, () => {
      $('a').each((_, el) => {
        const a = $(el);
        const text = (a.attr('aria-label') || a.text() || a.find('img').attr('alt') || '').trim();
        assert.ok(text.length > 0, `link with no accessible name: ${$.html(el)}`);
        assert.ok(!/^(click here|here)$/i.test(text), `vague link text "${text}"`);
      });
    });

    test(`${label}: 600px max width with an Outlook ghost table`, () => {
      assert.match(html, /<!--\[if mso\]><table role="presentation" align="center" width="600"/);
      const container = $('table.container');
      assert.equal(container.length, 1);
      if (kind === 'dist') assert.match(container.attr('style') || '', /max-width:\s*600px/);
    });

    test(`${label}: dark mode rules for Apple Mail and Outlook.com`, () => {
      assert.match(html, /@media \(prefers-color-scheme: dark\)/);
      assert.match(html, /\[data-ogsc\]/);
      assert.match(html, /\[data-ogsb\]/);
    });
  }

  test(`${name} (dist): brand tokens are all resolved`, () => {
    assert.doesNotMatch(distHtml(name), /var\(--/);
  });

  test(`${name} (dist): email addresses and long codes can wrap on a phone`, () => {
    const $ = load(distHtml(name));
    // Deepest elements whose own text prints the value (not mailto: links or the preheader).
    const printed = $('td, p, a, strong, span').filter((_, el) =>
      $(el).contents().toArray().some((n) => n.type === 'text' && /\{\{(account_email|support_email|discount_code|tracking_number)\}\}/.test(n.data)));
    printed.each((_, el) => {
      assert.match($(el).attr('style') || '', /overflow-wrap:\s*anywhere/, $.html(el).slice(0, 200));
    });
  });

  test(`${name} (src): uses the shared style block`, () => {
    const head = (html) => html.slice(0, html.indexOf('</head>')).replace(/<title>.*<\/title>/, '');
    assert.equal(head(srcHtml(name)), head(srcHtml('order-confirmation')));
  });
}
