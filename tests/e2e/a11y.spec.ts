import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEME_IDS } from '../../src/lib/theme';

// Every page type, in both themes, at a desktop and a phone width (Build Plan v8, S7).
const local = !process.env.BASE_URL;
const pages = ['/', '/projects/', '/projects/?group=research', '/projects/craft/', '/about/', '/shelf/', '/blog/', '/blog/?show=notes',
  ...(local ? ['/blog/sample-post/', '/blog/tags/evals/'] : []), '/404.html'];
const widths = [1440, 390];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function axe(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

for (const theme of THEME_IDS) {
  for (const width of widths) {
    for (const path of pages) {
      test(`axe: ${path} (${theme}, ${width})`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 900 } });
        await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
        const page = await ctx.newPage();
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(await axe(page)).toEqual([]);
        await ctx.close();
      });
    }
  }

  test(`axe: search dialog open (${theme})`, async ({ browser }) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
    await expect(page.getByRole('option').first()).toBeVisible();
    expect(await axe(page)).toEqual([]);
    await ctx.close();
  });
}
