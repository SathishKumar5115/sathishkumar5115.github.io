/** The two visitor themes (Tech Spec v8, 3.2). Colours live in styles/tokens.css; this list drives the toggle, the head script and the tests. */
export const THEMES = [
  { id: 'light', name: 'Light', dark: false, bg: '#ffffff' },
  { id: 'dark', name: 'Dark', dark: true, bg: '#0f0f13' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export const THEME_IDS = THEMES.map((t) => t.id) as ThemeId[];
export const STORAGE_KEY = 'sk-theme';
/** v6 keys: sk-mode (light | dark) and sk-pal (palette). Read once, then removed. */
export const LEGACY_KEYS = { mode: 'sk-mode', palette: 'sk-pal' } as const;
/** v7 theme ids, mapped once to light or dark. */
export const V7_THEMES: Record<string, ThemeId> = {
  paper: 'light', solarized: 'light', latte: 'light',
  paperdark: 'dark', gruvbox: 'dark', dracula: 'dark', nord: 'dark', mocha: 'dark', tokyo: 'dark',
};

export function isTheme(v: unknown): v is ThemeId {
  return typeof v === 'string' && (THEME_IDS as string[]).includes(v);
}

/**
 * Picks the theme on load. Same rules as the inline head script in Base.astro
 * (that script cannot import, so it repeats them; the e2e tests cover it).
 */
export function resolveTheme(stored: string | null, legacyMode: string | null, prefersDark: boolean): ThemeId {
  if (isTheme(stored)) return stored;
  if (stored && stored in V7_THEMES) return V7_THEMES[stored];
  if (legacyMode === 'dark' || legacyMode === 'light') return legacyMode;
  return prefersDark ? 'dark' : 'light';
}

export function themeBg(id: ThemeId): string {
  return THEMES.find((t) => t.id === id)!.bg;
}
