import { expect, test, type Page } from '@playwright/test';

const html = (page: Page) => page.locator('html');
const toggle = (page: Page) => page.getByRole('banner').getByRole('button', { name: /switch to (dark|light) theme/i });

test('follows the system setting when nothing is stored', async ({ browser }) => {
  for (const scheme of ['dark', 'light'] as const) {
    const ctx = await browser.newContext({ colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', scheme);
    await ctx.close();
  }
});

test('the toggle flips the theme, which persists across reload', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(toggle(page)).toHaveAccessibleName('Switch to dark theme');
  await toggle(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  await expect(toggle(page)).toHaveAccessibleName('Switch to light theme');
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  await toggle(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await ctx.close();
});

test('a v7 theme is mapped once to light or dark', async ({ browser }) => {
  for (const [old, want] of [['dracula', 'dark'], ['solarized', 'light']] as const) {
    const ctx = await browser.newContext({ colorScheme: want === 'dark' ? 'light' : 'dark' });
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('sk-theme', t); sessionStorage.setItem('seeded', '1'); } }, old);
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', want);
    expect(await page.evaluate(() => localStorage.getItem('sk-theme'))).toBe(want);
    await ctx.close();
  }
});

test('the v6 light/dark choice is converted once', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sk-mode', 'dark');
      localStorage.setItem('sk-pal', 'teal');
      sessionStorage.setItem('seeded', '1');
    }
  });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => [localStorage.getItem('sk-theme'), localStorage.getItem('sk-mode'), localStorage.getItem('sk-pal')])).toEqual(['dark', null, null]);
  await ctx.close();
});

test('theme is set before first paint (no flash)', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    localStorage.setItem('sk-theme', 'dark');
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { __themeAtDcl: string }).__themeAtDcl = document.documentElement.dataset.theme ?? '';
    });
  });
  const page = await ctx.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => (window as unknown as { __themeAtDcl: string }).__themeAtDcl)).toBe('dark');
  await ctx.close();
});

test('renders with storage unavailable', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await ctx.close();
});

test('360px has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
