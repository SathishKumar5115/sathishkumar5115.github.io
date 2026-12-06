import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEMES, THEME_IDS, V7_THEMES, isTheme, resolveTheme, themeBg } from '../../src/lib/theme';

describe('themes', () => {
  it('has light and dark only, light first', () => {
    expect(THEME_IDS).toEqual(['light', 'dark']);
  });
  it('validates theme ids', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('nord')).toBe(false);
    expect(isTheme(null)).toBe(false);
  });
  it('prefers a stored theme', () => {
    expect(resolveTheme('dark', 'light', false)).toBe('dark');
    expect(resolveTheme('light', null, true)).toBe('light');
  });
  it('maps every v7 theme to light or dark', () => {
    for (const id of ['paper', 'solarized', 'latte']) expect(resolveTheme(id, null, true)).toBe('light');
    for (const id of ['paperdark', 'gruvbox', 'dracula', 'nord', 'mocha', 'tokyo']) expect(resolveTheme(id, null, false)).toBe('dark');
    expect(Object.keys(V7_THEMES)).toHaveLength(9);
  });
  it('converts the v6 light/dark choice', () => {
    expect(resolveTheme(null, 'dark', false)).toBe('dark');
    expect(resolveTheme(null, 'light', true)).toBe('light');
  });
  it('falls back to the system setting, ignoring junk', () => {
    expect(resolveTheme('teal', 'auto', true)).toBe('dark');
    expect(resolveTheme(null, null, false)).toBe('light');
  });
  it('theme-color matches the page colour in tokens.css', () => {
    const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
    for (const t of THEMES) {
      const block = css.match(new RegExp(`\\[data-theme='${t.id}'\\]\\s*\\{([^}]*)\\}`))![1];
      expect(block).toContain(`--bg: ${themeBg(t.id)}`);
    }
  });
});
