import { expect, test } from '@playwright/test';

test('about: bio, nested path, research, toolbox and the contact card', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Path so far', 'Research', 'Toolbox']);
  const mtech = page.getByRole('region', { name: 'M.Tech, Computer Science and Engineering' });
  await expect(mtech).toContainText('CGPA 9.64');
  await expect(mtech.getByRole('listitem')).toHaveText([/AI Software Engineer Intern, Intel.*Text-to-SQL agents.*Jul 2026 – now/]);
  const btech = page.getByRole('region', { name: 'B.Tech, CSE (IoT)' });
  await expect(btech.getByRole('listitem')).toHaveCount(3);
  await expect(page.getByRole('link', { name: /Byzantine-Robust Federated Learning/ })).toHaveAttribute('href', '/projects/craft/');
  await expect(page.locator('.toolbox dt')).toHaveText(['Languages', 'Frameworks', 'Data and cloud', 'Daily tools']);
  await expect(page.getByText('Views here are my own and not those of my employer.')).toBeVisible();
  const card = page.getByRole('complementary', { name: 'Contact card' });
  await expect(card.getByRole('link', { name: /Download resume/ })).toHaveAttribute('href', '/resume.pdf');
  await expect(card.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:/);
  await expect(card.getByRole('link', { name: 'YANT' })).toHaveAttribute('href', '/projects/yant/');
  await expect(page.locator('img')).toHaveCount(0); // no photo
});

test('about: the contact card sticks at 1440 and the label columns stack below 640px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about/');
  expect(await page.locator('.about-card').evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.locator('.about-card').evaluate((el) => getComputedStyle(el).position)).toBe('static');
  const cols = await page.locator('.stage .arow').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(cols).toBe(1);
});

test('about has no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/about/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
