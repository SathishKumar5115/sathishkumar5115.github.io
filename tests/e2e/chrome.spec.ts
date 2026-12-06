import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const phone = { width: 390, height: 844 };
const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main', exact: true });

test('header: links in order, current page marked, Resume opens in a new tab', async ({ page }) => {
  await page.goto('/projects/');
  const links = mainNav(page).getByRole('link');
  await expect(links).toHaveText([/Projects/, /Blog/, /Shelf/, /About/, /Resume/]);
  await expect(mainNav(page).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  const resume = mainNav(page).getByRole('link', { name: /Resume/ });
  await expect(resume).toHaveAttribute('target', '_blank');
  await expect(resume).toHaveAccessibleName('Resume (opens in a new tab)');
});

test('phone: the nav wraps, every link stays visible, no tab bar', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/blog/');
  for (const name of ['Projects', 'Blog', 'Shelf', 'About', /Resume/]) await expect(mainNav(page).getByRole('link', { name })).toBeVisible();
  await expect(mainNav(page).getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation')).toHaveCount(1);
  await page.getByRole('button', { name: /switch to (dark|light) theme/i }).click();
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
});

test('Ctrl+K and Meta+K open and close search; Escape returns focus to the button', async ({ page }) => {
  await page.goto('/about/');
  for (const combo of ['Control+k', 'Meta+k']) {
    await page.keyboard.press(combo);
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
    await expect(page.getByRole('combobox')).toBeFocused();
    await page.keyboard.press(combo);
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeHidden();
  }
  const button = page.getByRole('button', { name: 'Search' });
  await button.click();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('footer: email, GitHub and LinkedIn in new tabs', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', /^mailto:/);
  for (const name of ['GitHub', 'LinkedIn']) {
    const link = footer.getByRole('link', { name: new RegExp(name) });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleName(`${name} (opens in a new tab)`);
  }
});

test('footer and no horizontal scroll at 360px on every page type', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/', '/projects/', '/projects/retro/', '/about/', '/shelf/', '/blog/', ...(process.env.BASE_URL ? [] : ['/blog/sample-post/']), '/404.html']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toContainText('Say hello.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
  }
});

for (const theme of ['light', 'dark']) {
  test(`axe at phone width (${theme})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: phone });
    await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
    const page = await ctx.newPage();
    await page.goto('/');
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await ctx.close();
  });
}
