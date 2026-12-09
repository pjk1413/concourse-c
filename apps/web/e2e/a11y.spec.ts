import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/trips/', '/signin/', '/trip/savannah-ga/'] as const;

async function expectNoAxeViolations(page: import('@playwright/test').Page, path: string) {
  await page.goto(path);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

for (const route of routes) {
  test(`axe: ${route} light`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('cc-theme', 'light');
    });
    await expectNoAxeViolations(page, route);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test(`axe: ${route} dark`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('cc-theme', 'dark');
    });
    await expectNoAxeViolations(page, route);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
}
