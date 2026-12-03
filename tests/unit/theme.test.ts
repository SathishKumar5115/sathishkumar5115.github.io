import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEMES, THEME_IDS, isTheme, resolveTheme, themeName } from '../../src/lib/theme';

describe('themes', () => {
  it('lists nine unique themes, Paper first', () => {
    expect(new Set(THEME_IDS).size).toBe(9);
    expect(THEME_IDS[0]).toBe('paper');
  });
  it('validates theme ids', () => {
    expect(isTheme('nord')).toBe(true);
    expect(isTheme('dark')).toBe(false);
    expect(isTheme(null)).toBe(false);
  });
  it('prefers a stored theme', () => {
    expect(resolveTheme('dracula', 'light', false)).toBe('dracula');
  });
  it('converts the v6 light/dark choice', () => {
    expect(resolveTheme(null, 'dark', false)).toBe('paperdark');
    expect(resolveTheme(null, 'light', true)).toBe('paper');
  });
  it('falls back to the system setting, ignoring junk', () => {
    expect(resolveTheme('teal', 'auto', true)).toBe('paperdark');
    expect(resolveTheme(null, null, false)).toBe('paper');
  });
  it('names themes', () => {
    expect(themeName('tokyo')).toBe('Tokyo Night');
  });
  it('swatch background matches the theme paper colour in tokens.css', () => {
    const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
    for (const t of THEMES) {
      const block = css.match(new RegExp(`\\[data-theme='${t.id}'\\]\\s*\\{([^}]*)\\}`))![1];
      expect(block).toContain(`--paper: ${t.swatch[0]}`);
    }
  });
});
