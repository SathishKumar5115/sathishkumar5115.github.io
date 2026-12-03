/** The nine visitor themes (decision 0017). Colours live in styles/tokens.css; this list drives the menu, the head script and the tests. */
export const THEMES = [
  { id: 'paper', name: 'Paper', dark: false, swatch: ['#f3efe6', '#c7bbf3', '#8fe0b5', '#f7d877'] },
  { id: 'solarized', name: 'Solarized Light', dark: false, swatch: ['#fdf6e3', '#9fa3e0', '#b5c95a', '#e3c25a'] },
  { id: 'latte', name: 'Catppuccin Latte', dark: false, swatch: ['#eff1f5', '#c6a6f7', '#a6dba0', '#f3cf8c'] },
  { id: 'paperdark', name: 'Paper Dark', dark: true, swatch: ['#1a1a19', '#c7bbf3', '#8fe0b5', '#f7d877'] },
  { id: 'gruvbox', name: 'Gruvbox', dark: true, swatch: ['#282828', '#d3869b', '#b8bb26', '#fabd2f'] },
  { id: 'dracula', name: 'Dracula', dark: true, swatch: ['#282a36', '#bd93f9', '#50fa7b', '#f1fa8c'] },
  { id: 'nord', name: 'Nord', dark: true, swatch: ['#2e3440', '#b48ead', '#a3be8c', '#ebcb8b'] },
  { id: 'mocha', name: 'Catppuccin Mocha', dark: true, swatch: ['#1e1e2e', '#cba6f7', '#a6e3a1', '#f9e2af'] },
  { id: 'tokyo', name: 'Tokyo Night', dark: true, swatch: ['#1a1b26', '#bb9af7', '#9ece6a', '#e0af68'] },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export const THEME_IDS = THEMES.map((t) => t.id) as ThemeId[];
export const DEFAULT_LIGHT: ThemeId = 'paper';
export const DEFAULT_DARK: ThemeId = 'paperdark';
export const STORAGE_KEY = 'sk-theme';
/** v6 keys: sk-mode (light | dark) and sk-pal (palette). Read once, then removed. */
export const LEGACY_KEYS = { mode: 'sk-mode', palette: 'sk-pal' } as const;

export function isTheme(v: unknown): v is ThemeId {
  return typeof v === 'string' && (THEME_IDS as string[]).includes(v);
}

/**
 * Picks the theme on load. Same rules as the inline head script in Base.astro
 * (that script cannot import, so it repeats them; the e2e tests cover it).
 */
export function resolveTheme(stored: string | null, legacyMode: string | null, prefersDark: boolean): ThemeId {
  if (isTheme(stored)) return stored;
  if (legacyMode === 'dark') return DEFAULT_DARK;
  if (legacyMode === 'light') return DEFAULT_LIGHT;
  return prefersDark ? DEFAULT_DARK : DEFAULT_LIGHT;
}

export function themeName(id: ThemeId): string {
  return THEMES.find((t) => t.id === id)!.name;
}
