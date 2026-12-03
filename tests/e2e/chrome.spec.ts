import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const phone = { width: 390, height: 844 };
const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main', exact: true });
const tabBar = (page: Page) => page.getByRole('navigation', { name: 'Main (phone)' });

test('desktop: header links, no tab bar, current page marked', async ({ page }) => {
  await page.goto('/projects/');
  await expect(mainNav(page).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  for (const name of ['Blog', 'About', 'Shelf']) await expect(mainNav(page).getByRole('link', { name })).toBeVisible();
  await expect(tabBar(page)).toBeHidden();
});

test('phone: tab bar replaces the header links; About stays', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/blog/');
  await expect(tabBar(page)).toBeVisible();
  await expect(tabBar(page).getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page');
  await expect(mainNav(page).getByRole('link', { name: 'Projects' })).toBeHidden();
  await expect(mainNav(page).getByRole('link', { name: 'About' })).toBeVisible();
  for (const b of await tabBar(page).locator('a, button').all()) {
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await tabBar(page).getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('phone: Theme tab opens the sheet and picks a theme', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/');
  const opener = tabBar(page).getByRole('button', { name: /change theme/i });
  await opener.click();
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Gruvbox' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'gruvbox');
  await expect(opener).toHaveAccessibleName('Theme: Gruvbox. Change theme');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: 'Choose a theme' })).toBeHidden();
  await expect(opener).toBeFocused();
});

test('phone: Search tab opens search', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/');
  await tabBar(page).getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
});

test('Ctrl+K and Meta+K open and close search', async ({ page }) => {
  await page.goto('/about/');
  for (const combo of ['Control+k', 'Meta+k']) {
    await page.keyboard.press(combo);
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
    await expect(page.getByRole('combobox')).toBeFocused();
    await page.keyboard.press(combo);
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeHidden();
  }
});

test('footer and no horizontal scroll at 360px on every page type', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/', '/projects/', '/projects/retro/', '/about/', '/shelf/', '/blog/', ...(process.env.BASE_URL ? [] : ['/blog/sample-post/']), '/404.html']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toContainText('Views are my own');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
  }
});

for (const theme of ['paper', 'tokyo']) {
  test(`axe at phone width with the theme sheet open (${theme})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: phone });
    await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
    const page = await ctx.newPage();
    await page.goto('/');
    await tabBar(page).getByRole('button', { name: /change theme/i }).click();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await ctx.close();
  });
}
