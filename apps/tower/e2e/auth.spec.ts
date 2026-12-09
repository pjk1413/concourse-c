import { expect, test } from '@playwright/test';
import { STUB_SCENARIO_KEY } from '../src/lib/auth/stub';

test('admin without MFA sees only the enrolment screen', async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, 'admin-no-mfa');
    localStorage.setItem('cc-theme', 'light');
  }, STUB_SCENARIO_KEY);

  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('heading', { name: 'Set up authenticator' })).toBeVisible();
  await expect(page.getByTestId('mfa-secret')).toHaveText('STUBSECRET');
  await expect(page.getByRole('navigation', { name: 'Tower' })).toHaveCount(0);
  await expect(page.getByText('Not built yet.')).toHaveCount(0);
  await expect(page.getByText('Daily rotation')).toHaveCount(0);
});

test('non-admin sees Not authorised and no admin data', async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, 'non-admin');
  }, STUB_SCENARIO_KEY);

  await page.goto('/');

  await expect(page.getByText('Not authorised')).toBeVisible();
  await expect(page.getByText(/not a Tower admin/)).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Tower' })).toHaveCount(0);
  await expect(page.getByText('Not built yet.')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Tower' })).toHaveCount(0);
});

test('aal2 admin reaches the protected shell with ThemeToggle', async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, 'admin-ready');
    localStorage.setItem('cc-theme', 'light');
  }, STUB_SCENARIO_KEY);

  await page.goto('/');

  await expect(page.getByRole('navigation', { name: 'Tower' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tower' })).toBeVisible();
  await expect(page.getByText('Not built yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
