import { expect, test } from '@playwright/test';

test('home shows the pitch, terminal, Now line, Proof of work and contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learning to build software that works.');
  await expect(page.getByText('AI Software Engineer Intern at Intel')).toHaveCount(1);
  await expect(page.getByRole('log', { name: 'Terminal output' })).toContainText('Sathishkumar R');
  await expect(page.locator('.now-line')).toContainText('Building Groundwork');
  await expect(page.locator('.now-line time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  const proof = page.getByRole('list', { name: 'Selected projects' });
  await expect(proof.getByRole('heading', { level: 3 })).toHaveText(['CRAFT', 'Ouroboros', 'FoodIndex']);
  await expect(proof.getByRole('img')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'All 13 projects →' })).toHaveAttribute('href', '/projects/');
  await expect(page.getByRole('link', { name: 'Say hello →' })).toHaveAttribute('href', /^mailto:/);
});

test('terminal: commands, history, Tab completion and open', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  const log = page.getByRole('log', { name: 'Terminal output' });
  await input.fill('help');
  await input.press('Enter');
  await expect(log).toContainText('open <name>');
  await input.fill('ls');
  await input.press('Enter');
  await expect(log).toContainText('craft  ouroboros');
  await input.fill('sudo');
  await input.press('Enter');
  await expect(log).toContainText('command not found: sudo. Type help.');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('sudo');
  await input.fill('clear');
  await input.press('Enter');
  await expect(log.locator('.tty-line')).toHaveCount(0);
  await input.fill('open cr');
  await input.press('Tab');
  await expect(input).toHaveValue('open craft');
  await expect(input).toBeFocused();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/craft\/$/);
});

test('terminal: Tab with nothing to complete moves focus on (no keyboard trap)', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  await input.focus();
  await input.press('Tab');
  await expect(input).not.toBeFocused();
});

test('without JavaScript the terminal shows whoami and no prompt', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('log', { name: 'Terminal output' })).toContainText('CRAFT, federated intrusion detection');
  await expect(page.getByRole('textbox', { name: 'Terminal command' })).toHaveCount(0);
  await ctx.close();
});

test('phone: Proof of work is a sideways snapping row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const list = page.getByRole('list', { name: 'Selected projects' });
  expect(await list.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain('x');
  expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await list.evaluate((el) => el.scrollBy({ left: 320 }));
  await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
});

test('reduced motion turns the rise-in off', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  expect(await page.locator('.hero-copy').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await ctx.close();
});

for (const width of [360, 768, 1280]) {
  test(`home has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
