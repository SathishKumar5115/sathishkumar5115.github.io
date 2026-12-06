import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEME_IDS } from '../../src/lib/theme';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const ON_ACCENT = css.match(/--on-accent:\s*(#[0-9a-f]{6})/i)![1];

function tokens(theme: string): Record<string, string> {
  const re = new RegExp(`\\[data-theme='${theme}'\\]\\s*\\{([^}]*)\\}`);
  const block = css.match(re)?.[1];
  if (!block) throw new Error(`no block for ${theme}`);
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));
}

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const BASE = ['bg', 'surface', 'ink', 'ink-2', 'muted', 'line', 'line-2', 'edge', 'plate', 'accent', 'accent-hover', 'link'];
const BANDS = ['band-research', 'band-agents', 'band-ml', 'band-apps'];
const MARK = ['on-band', 'hl'];
const TERM = ['term-bg', 'term-fg', 'term-muted', 'term-list', 'term-edge'];
const CODE = ['code-fg', 'code-kw', 'code-str', 'code-num', 'code-com', 'code-fn'];

type Pair = [string, string, number];
// [foreground, background, minimum] (Tech Spec v8, 3.3)
const pairs: Pair[] = [
  ...['ink', 'ink-2', 'muted'].flatMap((fg): Pair[] => [[fg, 'bg', 4.5], [fg, 'surface', 4.5]]),
  ['link', 'bg', 4.5],
  ...BANDS.map((b): Pair => ['on-band', b, 4.5]),
  ['on-band', 'hl', 4.5], // the SR tile and text selection
  ...CODE.map((fg): Pair => [fg, 'code-bg', 4.5]),
  ['term-fg', 'term-bg', 4.5],
  ['term-muted', 'term-bg', 4.5],
  ['term-list', 'term-bg', 4.5],
  ['accent', 'term-bg', 4.5], // the $ prompt
  ['edge', 'bg', 3], // borders of pressable things
  ['accent', 'bg', 3], // focus ring
];

describe('colour contrast (WCAG 2.x) in both themes', () => {
  for (const theme of THEME_IDS) {
    const t = tokens(theme);
    it(`${theme} defines every token`, () => {
      for (const k of [...BASE, ...BANDS, ...MARK, ...TERM, 'code-bg', ...CODE]) expect(t[k], k).toMatch(/^#[0-9a-f]{6}$/i);
    });
    for (const [fg, bg, min] of pairs) {
      it(`${theme}: ${fg} on ${bg} >= ${min}`, () => {
        expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
      });
    }
    for (const fill of ['accent', 'accent-hover']) {
      it(`${theme}: button text on --${fill} >= 4.5`, () => {
        expect(ratio(ON_ACCENT, t[fill])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
