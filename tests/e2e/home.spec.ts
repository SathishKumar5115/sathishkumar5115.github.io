import { expect, test } from '@playwright/test';

test('home: hero, terminal, featured projects, write-ups and notes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("I build AI agents, and the evals that tell me when they're wrong.");
  await expect(page.getByRole('link', { name: 'See my projects' })).toHaveAttribute('href', '/projects/');
  const resume = page.getByRole('main').getByRole('link', { name: /^Resume/ });
  await expect(resume).toHaveAttribute('href', '/resume.pdf');
  await expect(resume).toHaveAttribute('target', '_blank');
  const built = page.getByRole('region', { name: "Things I've built" });
  await expect(built.getByRole('heading', { level: 3 })).toHaveText(['CRAFT', 'YANT', 'Groundwork']);
  await expect(page.getByRole('region', { name: 'Recent write-ups' }).getByRole('link', { name: /^2026 CRAFT:/ })).toHaveAttribute('href', '/projects/craft/');
  const notes = page.getByRole('region', { name: 'From the blog' });
  await expect(notes.getByRole('listitem')).toHaveCount(5);
  await expect(notes.getByRole('listitem').first()).toHaveText(/Dec 2026\s*Paused Groundwork after v0\./);
});

test('the terminal opens with whoami, now, ls and contact, even without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  const log = page.getByRole('log', { name: 'Terminal output' });
  for (const t of ['whoami', 'M.Tech at VIT Chennai', 'building  YANT, web novel translation', 'craft/  yant/  groundwork/  retro/', '+6 more']) await expect(log).toContainText(t);
  await expect(log.getByRole('link', { name: /github/ })).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('textbox', { name: 'Terminal command' })).toHaveCount(0);
  await ctx.close();
});

test('terminal: commands, history, Tab completion and open', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  const log = page.getByRole('log', { name: 'Terminal output' });
  await input.fill('help');
  await input.press('Enter');
  await expect(log).toContainText('open <name>  cd <name>  cat <project>');
  await input.fill('cd projets');
  await input.press('Enter');
  await expect(log).toContainText('did you mean projects?');
  await input.fill('ls -a');
  await input.press('Enter');
  await expect(log).toContainText('overlord/');
  await input.fill('cat contact');
  await input.press('Enter');
  await expect(log.getByRole('link', { name: 'email' })).toHaveCount(2);
  await input.fill('sudo');
  await input.press('Enter');
  await expect(log).toContainText('command not found: sudo. try help');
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

test('terminal: projects navigates and search opens the search dialog', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  await input.fill('search');
  await input.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
  await page.keyboard.press('Escape');
  await input.fill('projects');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('terminal: Tab with nothing to complete moves focus on (no keyboard trap)', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  await input.focus();
  await input.press('Tab');
  await expect(input).not.toBeFocused();
});

for (const width of [360, 768, 1280]) {
  test(`home has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
