import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEME_IDS } from '../../src/lib/theme';

// One page per page type (Home, Projects index, Project, About, Shelf, Now, Blog, 404).
const pages = ['/', '/projects/', '/projects/retro/', '/about/', '/shelf/', '/blog/', ...(process.env.BASE_URL ? [] : ['/blog/sample-post/']), '/404.html'];

for (const theme of THEME_IDS) {
  {
    for (const path of pages) {
      test(`axe: ${path} (${theme})`, async ({ browser }) => {
        const ctx = await browser.newContext();
        await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
        const page = await ctx.newPage();
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
        await ctx.close();
      });
    }
  }
}

for (const theme of ['paper', 'paperdark']) {
  test(`axe: search dialog open (${theme})`, async ({ browser }) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
    await expect(page.getByRole('option').first()).toBeVisible();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await ctx.close();
  });
}

for (const theme of ['paper', 'dracula']) {
  test(`axe: theme menu open (${theme})`, async ({ browser }) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript((t) => localStorage.setItem('sk-theme', t), theme);
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: /change theme/i }).click();
    await expect(page.getByRole('group', { name: 'Choose a theme' })).toBeVisible();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await ctx.close();
  });
}
