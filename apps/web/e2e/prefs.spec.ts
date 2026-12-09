import { expect, test } from '@playwright/test';

test('departure form keeps values across reloads', async ({ page }) => {
  await page.goto('/');
  const origin = page.getByLabel('Flying from');
  await expect(origin).toContainText('St. Louis (STL)');
  await origin.selectOption('MCI');

  const leave = page.getByLabel('Leave');
  const ret = page.getByLabel('Return');
  await leave.fill('2026-12-18');
  await ret.fill('2026-12-20');
  await page.getByRole('radio', { name: '1 adult' }).click();

  await page.reload();

  await expect(page.getByLabel('Flying from')).toHaveValue('MCI');
  await expect(page.getByLabel('Leave')).toHaveValue('2026-12-18');
  await expect(page.getByLabel('Return')).toHaveValue('2026-12-20');
  await expect(page.getByRole('radio', { name: '1 adult' })).toHaveAttribute('aria-checked', 'true');
});
