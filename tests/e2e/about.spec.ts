import { expect, test } from '@playwright/test';

test('about shows bio, how I work, the nested path, toolbox and the contact card', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
  await expect(page.locator('.how li')).toHaveCount(3);
  const mtech = page.getByRole('region', { name: 'M.Tech, Computer Science and Engineering' });
  await expect(mtech).toContainText('CGPA 9.64');
  await expect(mtech.getByRole('listitem')).toHaveText([/AI Software Engineer Intern, Intel/]);
  const btech = page.getByRole('region', { name: 'B.Tech, CSE (IoT)' });
  await expect(btech.getByRole('listitem')).toHaveCount(3);
  await expect(page.locator('.toolbox dt')).toHaveText(['Languages', 'Frameworks', 'Data and cloud', 'Daily tools']);
  const card = page.getByRole('complementary', { name: 'Contact card' });
  await expect(card.getByRole('link', { name: 'Resume (PDF)' })).toHaveAttribute('href', '/resume.pdf');
  await expect(card.getByRole('link', { name: 'Groundwork' })).toHaveAttribute('href', '/projects/groundwork/');
  await expect(page.locator('img')).toHaveCount(0); // no photo (R4)
});

test('about: the contact card is sticky on desktop, and dates stack above entries below 520px', async ({ page }) => {
  await page.goto('/about/');
  expect(await page.locator('.about-card').evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
  await page.setViewportSize({ width: 390, height: 800 });
  const cols = await page.locator('.stage .dategrid').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(cols).toBe(1);
});

test('about has no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/about/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
