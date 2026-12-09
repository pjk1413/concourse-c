import { defineConfig } from '@playwright/test';

/** E2E against the static export with the stubbed auth client (no hosted Supabase). */
export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://localhost:3001',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: 'pnpm exec serve out -l 3001',
    port: 3001,
    reuseExistingServer: true,
  },
});
