import { expect, test } from '@playwright/test';

// The e2e build includes the draft sample post (SHOW_DRAFTS=1, see playwright.config.ts). The live site
// (smoke run, BASE_URL set) never has it, so those tests run only locally and in CI, and the live site gets the empty state.
const live = !!process.env.BASE_URL;

test('live blog shows the empty state until a post is published', async ({ page, request }) => {
  test.skip(!live, 'local builds include the draft sample post');
  await page.goto('/blog/');
  await expect(page.getByText('No posts yet')).toBeVisible();
  await expect(page.locator('.empty').getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects/');
  expect((await request.get('/rss.xml')).status()).toBe(404);
  expect((await request.get('/blog/sample-post/')).status()).toBe(404);
});

test('blog index: latest post card, RSS link', async ({ page }) => {
  test.skip(live, 'the draft post is not on the live site');
  await page.goto('/blog/');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  const latest = page.locator('a.latest');
  await expect(latest).toContainText(/Latest · .* min read/);
  await expect(latest).toHaveAttribute('href', '/blog/sample-post/');
  await expect(page.getByRole('link', { name: 'RSS feed' })).toHaveAttribute('href', '/rss.xml');
});

test('post page: meta, tags, code frame, pull quote, On this page, related project, thanks', async ({ page, context }) => {
  test.skip(live, 'the draft post is not on the live site');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/blog/sample-post/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.post-head .eyebrow')).toContainText(/min read/);
  await expect(page.getByRole('link', { name: '#agents' })).toHaveAttribute('href', '/blog/tags/agents/');
  const frame = page.getByRole('figure', { name: 'agent/loop.py' });
  await expect(frame).toBeVisible();
  await expect(frame.locator('.astro-code span').first()).toBeVisible();
  await frame.getByRole('button', { name: 'Copy code' }).click();
  await expect(frame.getByRole('button', { name: 'Copy code' })).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^def lorem_ipsum\(dolor, sit=3\):\n/);
  await expect(page.locator('.prose blockquote')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveCount(3);
  await expect(page.getByRole('complementary', { name: 'About this post' }).getByRole('link', { name: 'CRAFT →' })).toHaveAttribute('href', '/projects/craft/');
  await expect(page.getByRole('main').getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:/);
});

test('code blocks follow the theme', async ({ page }) => {
  test.skip(live, 'the draft post is not on the live site');
  await page.goto('/blog/sample-post/');
  const pre = page.locator('pre.astro-code').first();
  const colours = async () => pre.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el.querySelector('span span') ?? el).color]);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  const light = await colours();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  expect(await colours()).not.toEqual(light);
});

test('tag page and RSS feed', async ({ page, request }) => {
  test.skip(live, 'the draft post is not on the live site');
  await page.goto('/blog/tags/evals/');
  await expect(page.getByRole('heading', { level: 1, name: '#evals' })).toBeVisible();
  await expect(page.locator('.prow')).toHaveCount(1);
  const rss = await request.get('/rss.xml');
  expect(rss.status()).toBe(200);
  expect(await rss.text()).toContain('<link>https://sathishkumar5115.github.io/blog/sample-post/</link>');
});

test('shelf lists tools in Build, Think and Run', async ({ page }) => {
  await page.goto('/shelf/');
  await expect(page.getByRole('heading', { level: 1, name: 'Shelf' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Build', 'Think', 'Run']);
  await expect(page.locator('.tool')).toHaveCount(7);
  await expect(page.getByRole('region', { name: 'Build' }).locator('.tool-name')).toHaveText(['Claude Code', 'Astro', 'px0']);
  await expect(page.getByText(/later/i)).toHaveCount(0);
});

test('the old /now/ page sends visitors to Home', async ({ page }) => {
  await page.goto('/now/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("I build AI agents, and the evals that tell me when they're wrong.");
});

test('unknown path serves the 404 page', async ({ page }) => {
  const res = await page.goto('/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Projects', exact: true }).last()).toHaveAttribute('href', '/projects/');
});

test('sitemap and robots are served', async ({ request }) => {
  const sm = await request.get('/sitemap-index.xml');
  expect(sm.status()).toBe(200);
  expect(await sm.text()).toContain('sitemap-0.xml');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://sathishkumar5115.github.io/sitemap-index.xml');
});

for (const path of ['/blog/', '/shelf/', '/404.html']) {
  test(`${path} has no horizontal scroll at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
