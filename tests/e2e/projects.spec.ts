import { expect, test } from '@playwright/test';

const visible = (page: import('@playwright/test').Page) => page.locator('.pgrid > li:visible');

test('projects grid shows all 12 in rank order, each with a band label', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { level: 1, name: "Things I've built" })).toBeVisible();
  await expect(visible(page)).toHaveCount(12);
  await expect(page.locator('.pcard-title').first()).toHaveText('CRAFT');
  await expect(page.locator('.pcard-title').nth(1)).toHaveText('YANT');
  await expect(page.locator('.pcard').first().locator('.pcard-band')).toHaveText('[ M.Tech research ]');
  await expect(page.locator('.pcard').first().locator('.pcard-meta')).toHaveText('2026 · NCSET paper');
});

test('filters by group with counts, announces it, and mirrors ?group=', async ({ page }) => {
  await page.goto('/projects/');
  const filters = page.getByRole('group', { name: 'Filter projects' });
  await expect(filters.getByRole('button')).toHaveText([/^All\s*12/, /^Agents and LLMs\s*3/, /^Research\s*1/, /^ML and security\s*3/, /^Apps and IoT\s*5/]);
  await expect(filters.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  await filters.getByRole('button', { name: /^ML and security/ }).click();
  await expect(visible(page)).toHaveCount(3);
  await expect(page).toHaveURL(/\?group=ml$/);
  await expect(page.locator('[data-filter-status]')).toHaveText('Showing 3 of 12');
  await filters.getByRole('button', { name: /^Apps and IoT/ }).click();
  await expect(visible(page)).toHaveCount(5);
  await filters.getByRole('button', { name: /^All/ }).click();
  await expect(visible(page)).toHaveCount(12);
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('?group= opens a filtered view; a bad value is ignored', async ({ page }) => {
  await page.goto('/projects/?group=agents');
  await expect(visible(page)).toHaveCount(3);
  await expect(page.getByRole('button', { name: /^Agents and LLMs/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/projects/?group=nonsense');
  await expect(visible(page)).toHaveCount(12);
});

test('without JavaScript every card shows and the filters are hidden', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/projects/?group=agents');
  await expect(page.locator('.pgrid > li:visible')).toHaveCount(12);
  await expect(page.getByRole('group', { name: 'Filter projects' })).toBeHidden();
  await ctx.close();
});

test('the whole card opens the write-up, and the title link is the only tab stop', async ({ page }) => {
  await page.goto('/projects/');
  const card = page.locator('.pcard').filter({ hasText: 'AirSense' });
  await expect(card.getByRole('link')).toHaveCount(1);
  await expect(card.getByRole('link')).toHaveAccessibleName('AirSense');
  await card.locator('.pcard-band').click({ force: true }); // the title link's overlay covers the card, as intended
  await expect(page).toHaveURL(/\/projects\/airsense\/$/);
});

test('the removed This site page redirects to Projects', async ({ page }) => {
  await page.goto('/projects/this-site/');
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('private projects have no repository link', async ({ page }) => {
  for (const slug of ['groundwork', 'yant']) {
    await page.goto(`/projects/${slug}/`);
    await expect(page.getByRole('link', { name: 'Repository' })).toHaveCount(0);
  }
});

test('a project page shows the write-up, reading time, facts and the next project', async ({ page }) => {
  await page.goto('/projects/retro/');
  await expect(page.getByRole('heading', { level: 1, name: 'Retro' })).toBeVisible();
  await expect(page.getByText(/^\/\/ Agents and LLMs · Agent · 2026 · \d+ min read$/)).toBeVisible();
  for (const h of ['Problem', 'Approach', 'Key decisions', 'What I would change']) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  const side = page.getByRole('complementary', { name: 'Project facts' });
  await expect(side).toContainText('Stage 0, manual weekly review');
  await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveCount(4);
  await expect(page.getByRole('navigation', { name: 'More projects' }).getByRole('link')).toHaveText([/← Previous project\s*Groundwork/, /Next project →\s*GHA-BFP\+/]);
});

test('the pager wraps: last to first, first to last', async ({ page }) => {
  await page.goto('/projects/overlord/');
  await expect(page.getByRole('navigation', { name: 'More projects' }).getByRole('link', { name: /Next project/ })).toHaveAttribute('href', '/projects/craft/');
  await page.goto('/projects/craft/');
  await expect(page.getByRole('navigation', { name: 'More projects' }).getByRole('link', { name: /Previous project/ })).toHaveAttribute('href', '/projects/overlord/');
});

test('CRAFT page: kicker, paper link, custom facts, section list and citation', async ({ page }) => {
  await page.goto('/projects/craft/');
  await expect(page.getByText(/^\/\/ Research · M\.Tech, VIT Chennai · 2026 · \d+ min read$/)).toBeVisible();
  const paper = page.getByRole('main').getByRole('link', { name: /Read the paper/ });
  await expect(paper).toHaveAttribute('href', /drive\.google\.com/);
  await expect(paper).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: /^Code/ })).toHaveCount(0);
  const side = page.getByRole('complementary', { name: 'Project facts' });
  for (const t of ['NCSET', 'September 2025', 'UNSW-NB15, deduplicated', '10 clients, 3 compromised', 'TensorFlow']) await expect(side).toContainText(t);
  await expect(page.getByRole('article')).toContainText('Sathishkumar R and Prasad M. Byzantine-Robust Federated Learning Framework for Network Intrusion Detection Under Non-IID Data. NCSET, 2026.');
  const toc = page.getByRole('navigation', { name: 'On this page' });
  await expect(toc.getByRole('link')).toHaveText(['The problem', 'Why existing defences fail', 'How CRAFT works', 'Results', 'What it costs', 'How I tested it']);
  await toc.getByRole('link', { name: 'What it costs' }).click();
  await expect(toc.getByRole('link', { name: 'What it costs' })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('navigation', { name: 'More projects' }).getByRole('link', { name: /Next project/ })).toContainText('YANT');
});

test('Copy puts the citation on the clipboard and says Copied', async ({ browser }) => {
  const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  await page.goto('/projects/craft/');
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^Sathishkumar R and Prasad M\. Byzantine-Robust .* NCSET, 2026\.$/);
  await expect(page.getByRole('button', { name: 'Copy' })).toBeVisible({ timeout: 3000 });
  await ctx.close();
});

test('desktop: the side column (On this page, then Facts) starts beside the title and stays in view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/craft/');
  const side = page.getByRole('complementary', { name: 'Project facts' });
  const toc = side.getByRole('navigation', { name: 'On this page' });
  const facts = side.getByText('venue');
  const kicker = (await page.getByText(/^\/\/ Research · M\.Tech/).boundingBox())!;
  const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
  expect(Math.abs((await toc.boundingBox())!.y - kicker.y)).toBeLessThan(24);
  expect((await toc.boundingBox())!.x).toBeGreaterThan(title.x + 560);
  expect((await toc.boundingBox())!.y).toBeLessThan((await facts.boundingBox())!.y);
  for (const dy of [600, 600]) { // the article is long enough for about 1300px of scrolling before the column reaches its end
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(300);
    const t = (await toc.boundingBox())!;
    expect(t.y).toBeGreaterThanOrEqual(0);
    expect(t.y).toBeLessThan(100);
    const f = (await facts.boundingBox())!;
    expect(f.y + f.height).toBeLessThan(900);
  }
});

test('phone: On this page sits above the article and does not stick', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/craft/');
  const side = page.getByRole('navigation', { name: 'On this page' });
  const problem = await page.getByRole('heading', { level: 2, name: 'The problem' }).boundingBox();
  expect((await side.boundingBox())!.y).toBeLessThan(problem!.y);
  expect(await side.evaluate((el) => getComputedStyle(el).position)).toBe('static');
});

test('home links into a project page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: "Things I've built" }).getByRole('link', { name: 'CRAFT' }).click();
  await expect(page).toHaveURL(/\/projects\/craft\/$/);
});

for (const path of ['/projects/', '/projects/?group=ml', '/projects/retro/', '/projects/craft/']) {
  test(`${path} has no horizontal scroll at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
