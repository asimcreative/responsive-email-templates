import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as cheerio from 'cheerio';
import { ROOT, SRC_DIR, DIST_DIR, listTemplates } from '../scripts/build.mjs';

export { ROOT, listTemplates };

export const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
export const srcHtml = (name) => read(join(SRC_DIR, `${name}.html`));
export const distHtml = (name) => read(join(DIST_DIR, `${name}.html`));
export const load = (html) => cheerio.load(html);
export const listDir = (dir) => readdirSync(join(ROOT, dir));

/** Placeholders shared by every template, documented once in the README. */
export const SHARED = ['company_name', 'company_address', 'logo_url', 'website_url', 'support_email', 'year'];

/**
 * Every Handlebars field a template reads. Fields inside {{#each list}} are
 * reported as "list[].field", so they can be matched against the README.
 */
export function placeholders(html) {
  const found = new Set();
  const stack = [];
  const scoped = (name) => {
    const ctx = [...stack].reverse().find(Boolean);
    return ctx ? `${ctx}.${name}` : name;
  };
  for (const [, sigil, body] of html.matchAll(/\{\{\{?\s*([#/^]?)\s*([^}]*?)\s*\}?\}\}/g)) {
    if (sigil === '/') {
      stack.pop();
    } else if (sigil === '#' || sigil === '^') {
      const [helper, arg] = body.split(/\s+/);
      if (helper === 'each') {
        found.add(scoped(arg));
        stack.push(`${scoped(arg)}[]`);
      } else {
        if (arg) found.add(scoped(arg));
        stack.push(null);
      }
    } else if (body !== 'else' && body !== 'this') {
      found.add(scoped(body));
    }
  }
  return [...found].sort();
}

/** Top-level and list[].field keys of a sample data object. */
export function sampleKeys(data) {
  const keys = [];
  for (const [key, value] of Object.entries(data)) {
    keys.push(key);
    if (Array.isArray(value)) {
      for (const field of new Set(value.flatMap((row) => Object.keys(row)))) keys.push(`${key}[].${field}`);
    }
  }
  return keys.sort();
}
