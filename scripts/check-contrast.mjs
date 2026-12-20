// WCAG 2.1 AA contrast check for every text/background token pair declared below. Source of truth: src/app/globals.css.
// Usage: node scripts/check-contrast.mjs   (exit 1 on any failure)
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/app/globals.css', 'file://' + process.cwd() + '/scripts/'), 'utf8');
const raw = new Map([...css.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const resolve = (name, depth = 0) => {
  const v = raw.get(name);
  if (!v) throw new Error(`token --color-${name} not found`);
  const ref = /^var\(--color-([a-z0-9-]+)\)$/.exec(v);
  if (ref) { if (depth > 5) throw new Error('token cycle'); return resolve(ref[1], depth + 1); }
  if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`token --color-${name} is not a #rrggbb value: ${v}`);
  return v;
};
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [foreground token, background token, minimum ratio, description]. 4.5 = normal text, 3 = large text / UI components / focus ring.
export const PAIRS = [
  ['foreground', 'background', 4.5, 'body text on page'],
  ['foreground', 'surface', 4.5, 'text on cards'],
  ['foreground', 'muted', 4.5, 'text on muted panels'],
  ['muted-foreground', 'background', 4.5, 'secondary text on page'],
  ['muted-foreground', 'surface', 4.5, 'secondary text on cards'],
  ['muted-foreground', 'muted', 4.5, 'secondary text on muted'],
  ['primary-foreground', 'primary', 4.5, 'primary button'],
  ['primary-foreground', 'primary-hover', 4.5, 'primary button hover'],
  ['primary', 'background', 4.5, 'primary-coloured links/text on page'],
  ['primary', 'surface', 4.5, 'primary-coloured text on cards'],
  ['secondary-foreground', 'secondary', 4.5, 'secondary button / chip'],
  ['accent-foreground', 'accent', 4.5, 'accent CTA'],
  ['accent', 'background', 4.5, 'accent text on page'],
  ['destructive-foreground', 'destructive', 4.5, 'destructive button'],
  ['destructive', 'background', 4.5, 'error text on page'],
  ['cream-50', 'forest-800', 4.5, 'footer text'],
  ['cream-200', 'forest-800', 4.5, 'footer secondary text'],
  ['forest-100', 'forest-900', 4.5, 'footer links on darkest green'],
  ['ink', 'forest-100', 4.5, 'text on light green'],
  // status badge tones (see src/lib/constants/status.ts)
  ['forest-800', 'forest-100', 4.5, 'badge success'],
  ['blue-700', 'blue-50', 4.5, 'badge info'],
  ['amber-800', 'amber-50', 4.5, 'badge warning'],
  ['red-700', 'red-50', 4.5, 'badge danger'],
  ['olive-800', 'olive-100', 4.5, 'badge olive'],
  ['ink-muted', 'cream-100', 4.5, 'badge neutral'],
  ['orange-800', 'orange-100', 4.5, 'badge accent'],
  // non-text UI
  ['ring', 'background', 3, 'focus ring on page'],
  ['ring', 'surface', 3, 'focus ring on cards'],
  ['olive-500', 'surface', 3, 'icon / graphic on cards'],
];

if (process.argv[1] && process.argv[1].endsWith('check-contrast.mjs')) {
  let failed = 0;
  for (const [fg, bg, min, what] of PAIRS) {
    const r = ratio(resolve(fg), resolve(bg));
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)} (min ${min})  ${fg} on ${bg}  - ${what}`);
  }
  console.log(failed ? `\n${failed} pair(s) below WCAG AA` : `\nAll ${PAIRS.length} token pairs meet WCAG AA`);
  process.exit(failed ? 1 : 0);
}
