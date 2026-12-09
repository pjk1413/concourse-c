import { defineConfig } from '@playwright/test';

/** E2E runs against the static export served locally plus the API on :8080 (see e2e/README.md). */
export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://localhost:3000',
    // CHROME_PATH lets sandboxes without Playwright's browser download use an installed Chrome.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: [
    { command: 'pnpm --filter @concourse/api dev', port: 8080, reuseExistingServer: true, cwd: '../..' },
    { command: 'pnpm exec serve out -l 3000', port: 3000, reuseExistingServer: true },
  ],
});
