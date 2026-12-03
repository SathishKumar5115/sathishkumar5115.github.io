import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEME_IDS } from '../../src/lib/theme';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const ON_AREA = css.match(/--on-area:\s*(#[0-9a-f]{6})/i)![1];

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

const BASE = ['paper', 'surface', 'ink', 'ink-2', 'ink-3', 'shadow', 'on-ink'];
const AREAS = ['sec', 'agt', 'dat', 'tol', 'res', 'iot'];
const CODE = ['code-fg', 'code-kw', 'code-str', 'code-num', 'code-com', 'code-fn'];

// [foreground, background, minimum]
const pairs: [string, string, number][] = [
  ...['ink', 'ink-2', 'ink-3'].flatMap((fg) => [[fg, 'paper', 4.5], [fg, 'surface', 4.5]] as [string, string, number][]),
  ['on-ink', 'ink', 4.5],
  ...CODE.map((fg) => [fg, 'code-bg', 4.5] as [string, string, number]),
  ['ink', 'paper', 3], // borders and the focus ring
];

describe('colour contrast (WCAG 2.x) in every theme', () => {
  it('has a token block for each of the nine themes', () => {
    expect(THEME_IDS).toHaveLength(9);
  });
  for (const theme of THEME_IDS) {
    const t = tokens(theme);
    it(`${theme} defines every token`, () => {
      for (const k of [...BASE, ...AREAS, 'code-bg', ...CODE]) expect(t[k], k).toMatch(/^#[0-9a-f]{6}$/i);
    });
    for (const [fg, bg, min] of pairs) {
      it(`${theme}: ${fg} on ${bg} >= ${min}`, () => {
        expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
      });
    }
    for (const area of AREAS) {
      it(`${theme}: text on --${area} >= 4.5`, () => {
        expect(ratio(ON_AREA, t[area])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
