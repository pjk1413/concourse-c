import { expect, test } from '@playwright/test';

test('first visit is light, toggle switches to dark and persists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('origins load from the API into the departure form', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Flying from')).toContainText('St. Louis (STL)');
});
