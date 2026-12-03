import { expect, test } from '@playwright/test';

const visible = (page: import('@playwright/test').Page) => page.locator('.pgrid > li:visible');

test('projects grid shows all 13, ordered by rank, each with a preview and alt text', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  await expect(visible(page)).toHaveCount(13);
  await expect(page.locator('.pcard-title').first()).toHaveText('CRAFT');
  for (const card of await page.locator('.pcard').all()) {
    await expect(card.locator('.preview')).toHaveAttribute('aria-hidden', 'true');
    await expect(card.locator('.pcard-art .sr-only')).not.toBeEmpty();
  }
});

test('filters by area with counts, announces it, and mirrors ?area=', async ({ page }) => {
  await page.goto('/projects/');
  const filters = page.getByRole('group', { name: 'Filter by area' });
  await expect(filters.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  await filters.getByRole('button', { name: /^Security/ }).click();
  await expect(visible(page)).toHaveCount(2);
  await expect(page).toHaveURL(/\?area=security$/);
  await expect(page.locator('[data-filter-status]')).toHaveText('Showing 2 of 13 projects');
  await filters.getByRole('button', { name: /^IoT/ }).click();
  await expect(visible(page)).toHaveCount(2);
  await filters.getByRole('button', { name: /^All/ }).click();
  await expect(visible(page)).toHaveCount(13);
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('?area= opens a filtered view; a bad value is ignored', async ({ page }) => {
  await page.goto('/projects/?area=tools');
  await expect(visible(page)).toHaveCount(4);
  await expect(page.getByRole('button', { name: /^Tools/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/projects/?area=nonsense');
  await expect(visible(page)).toHaveCount(13);
});

test('without JavaScript every card shows and the filters are hidden', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/projects/?area=tools');
  await expect(page.locator('.pgrid > li:visible')).toHaveCount(13);
  await expect(page.getByRole('group', { name: 'Filter by area' })).toBeHidden();
  await ctx.close();
});

test('the whole card opens the write-up, and the title link is the only tab stop', async ({ page }) => {
  await page.goto('/projects/');
  const card = page.locator('.pcard').filter({ hasText: 'AirSense' });
  await expect(card.getByRole('link')).toHaveCount(1);
  await expect(card.getByRole('link')).toHaveAccessibleName('AirSense');
  await card.locator('.pcard-art').click({ force: true }); // the title link's overlay covers the card, as intended
  await expect(page).toHaveURL(/\/projects\/airsense\/$/);
});

test('private projects have no repository link', async ({ page }) => {
  for (const slug of ['groundwork', 'yant']) {
    await page.goto(`/projects/${slug}/`);
    await expect(page.getByRole('link', { name: 'Repository' })).toHaveCount(0);
  }
});

test('a project page shows the write-up, facts and neighbours', async ({ page }) => {
  await page.goto('/projects/retro/');
  await expect(page.getByRole('heading', { level: 1, name: 'Retro' })).toBeVisible();
  for (const h of ['Problem', 'Approach', 'Key decisions', 'What I would change']) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  const facts = page.getByRole('complementary', { name: 'Project facts' });
  await expect(facts).toContainText('Stage 0, manual weekly review');
  await expect(facts.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveCount(4);
  await expect(page.getByRole('navigation', { name: 'More projects' }).getByRole('link')).toHaveCount(2);
});

test('CRAFT page: citation, chart, paper link, custom facts and section list', async ({ page }) => {
  await page.goto('/projects/craft/');
  await expect(page.getByText('Research · M.Tech project, VIT Chennai')).toBeVisible();
  await expect(page.getByText(/Paper: Byzantine-Robust Federated Learning/)).toBeVisible();
  await expect(page.getByRole('img', { name: /Bar chart.*CRAFT 10%.*Lower is better/ })).toBeVisible();
  const facts = page.getByRole('complementary', { name: 'Project facts' });
  for (const t of ['NCSET', 'UNSW-NB15, deduplicated', '10 clients, 3 compromised', 'TensorFlow']) await expect(facts).toContainText(t);
  await expect(facts.getByRole('link', { name: /Read the paper/ })).toHaveAttribute('href', /drive\.google\.com/);
  await expect(facts.getByRole('link', { name: 'Code' })).toHaveCount(0);
  const toc = facts.getByRole('navigation', { name: 'On this page' });
  await expect(toc.getByRole('link')).toHaveText(['The problem', 'Why existing defences fail', 'How CRAFT works', 'Results', 'What it costs', 'How I tested it']);
  await toc.getByRole('link', { name: 'What it costs' }).click();
  await expect(toc.getByRole('link', { name: 'What it costs' })).toHaveAttribute('aria-current', 'true');
  const pager = page.getByRole('navigation', { name: 'More projects' });
  await expect(pager.getByRole('link')).toHaveText(['← All projects', 'Ouroboros →']);
});

test('desktop: the facts panel stays in view while reading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/projects/craft/');
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(300);
  const box = await page.getByRole('complementary', { name: 'Project facts' }).boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeLessThan(100);
});

test('phone: facts sit under the title and the section list is hidden', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/craft/');
  const facts = await page.getByRole('complementary', { name: 'Project facts' }).boundingBox();
  const problem = await page.getByRole('heading', { level: 2, name: 'The problem' }).boundingBox();
  expect(facts!.y).toBeLessThan(problem!.y);
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeHidden();
});

test('home links into a project page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Read the write-up on CRAFT →' }).click();
  await expect(page).toHaveURL(/\/projects\/craft\/$/);
});

for (const path of ['/projects/', '/projects/?area=security', '/projects/retro/', '/projects/craft/']) {
  test(`${path} has no horizontal scroll at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
