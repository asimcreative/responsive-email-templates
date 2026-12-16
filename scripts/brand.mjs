// Turns one brand colour into the small palette the templates use.
// Every derived colour is checked against WCAG 2.x contrast so text stays
// readable whatever colour you pick.

export const CARD_LIGHT = '#ffffff';
export const CARD_DARK = '#171b23';

export function parseHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`Invalid brand colour "${hex}". Use a hex value such as #4f46e5.`);
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function toHex(rgb) {
  return '#' + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
}

function channel(v) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mix `a` towards `b`. amount 0 = a, 1 = b. */
export function mix(a, b, amount) {
  const A = parseHex(a);
  const B = parseHex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * amount));
}

/** Move `color` towards `target` in small steps until it reaches `ratio` against every background. */
function ensureContrast(color, backgrounds, target, ratio = 4.5) {
  for (let step = 0; step <= 40; step++) {
    const candidate = mix(color, target, step / 40);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= ratio)) return candidate;
  }
  return target;
}

export function brandPalette(input) {
  const brand = toHex(parseHex(input));
  const white = '#ffffff';
  const ink = '#111827';
  const soft = mix(brand, white, 0.9);
  const softDark = mix(brand, CARD_DARK, 0.8);
  const text = contrast(brand, white) >= contrast(brand, ink) ? white : ink;
  return {
    brand, // accent bar, progress steps, dashed borders: your exact colour
    'brand-button': ensureContrast(brand, [text], text === white ? '#000000' : white), // adjusted only if text would be hard to read
    'brand-text': text, // text on buttons
    'brand-ink': ensureContrast(brand, [CARD_LIGHT, soft], '#000000'), // links, badges and accents on white or the tint
    'brand-soft': soft, // tinted panels, light mode
    'brand-on-dark': ensureContrast(brand, [CARD_DARK, softDark], white), // links and badges on the dark card or tint
    'brand-soft-dark': softDark, // tinted panels, dark mode
  };
}

/** Replace var(--brand...) tokens with literal colours. Unknown tokens are an error. */
export function applyBrand(html, palette) {
  return html.replace(/var\(--(brand[a-z-]*)\)/g, (match, name) => {
    if (!(name in palette)) throw new Error(`Unknown brand token ${match}`);
    return palette[name];
  });
}
