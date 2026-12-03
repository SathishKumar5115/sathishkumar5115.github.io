import { expect, test, type Page } from '@playwright/test';

const html = (page: Page) => page.locator('html');
const themeButton = (page: Page) => page.getByRole('button', { name: /change theme/i });

test('follows the system setting when nothing is stored', async ({ browser }) => {
  for (const [scheme, theme] of [['dark', 'paperdark'], ['light', 'paper']] as const) {
    const ctx = await browser.newContext({ colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', theme);
    await ctx.close();
  }
});

test('the menu picks a theme, which persists across reload', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(themeButton(page)).toHaveAccessibleName('Theme: Paper. Change theme');
  await themeButton(page).click();
  await expect(themeButton(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('button', { name: 'Paper default', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Dracula' }).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'dracula');
  await expect(themeButton(page)).toHaveAccessibleName('Theme: Dracula. Change theme');
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-theme', 'dracula');
  await ctx.close();
});

test('every theme in the menu applies', async ({ page }) => {
  await page.goto('/');
  await themeButton(page).click();
  const opts = page.getByRole('group', { name: 'Choose a theme' }).getByRole('button');
  await expect(opts).toHaveCount(9);
  for (const id of ['paper', 'solarized', 'latte', 'paperdark', 'gruvbox', 'dracula', 'nord', 'mocha', 'tokyo']) {
    await page.locator(`[data-theme-id="${id}"]`).click();
    await expect(html(page)).toHaveAttribute('data-theme', id);
  }
});

test('keyboard: arrows move, Escape closes and returns focus', async ({ page }) => {
  await page.goto('/');
  await themeButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Paper default', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Solarized Light' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: 'Choose a theme' })).toBeHidden();
  await expect(themeButton(page)).toBeFocused();
});

test('clicking outside closes the menu', async ({ page }) => {
  await page.goto('/');
  await themeButton(page).click();
  await page.locator('main').click({ position: { x: 5, y: 5 } });
  await expect(page.getByRole('group', { name: 'Choose a theme' })).toBeHidden();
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
  await expect(html(page)).toHaveAttribute('data-theme', 'paperdark');
  expect(await page.evaluate(() => [localStorage.getItem('sk-theme'), localStorage.getItem('sk-mode'), localStorage.getItem('sk-pal')])).toEqual(['paperdark', null, null]);
  await ctx.close();
});

test('theme is set before first paint (no flash)', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    localStorage.setItem('sk-theme', 'nord');
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { __themeAtDcl: string }).__themeAtDcl = document.documentElement.dataset.theme ?? '';
    });
  });
  const page = await ctx.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => (window as unknown as { __themeAtDcl: string }).__themeAtDcl)).toBe('nord');
  await ctx.close();
});

test('renders with storage unavailable', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(html(page)).toHaveAttribute('data-theme', 'paper');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await ctx.close();
});

test('360px has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
