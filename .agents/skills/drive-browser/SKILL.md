---
name: drive-browser
description: Check a web or Tower screen against its design in a real browser, in light and dark.
---
1. Build and serve: `pnpm --filter @concourse/web build && pnpm --filter @concourse/web exec serve out -l 3000` (API on :8080).
2. Write or extend a Playwright test in `apps/web/e2e/`; use roles and labels (`getByRole`, `getByLabel`), never CSS classes.
3. Check both themes: click "Switch to dark mode" (header) or set `localStorage['cc-theme']='dark'` before load.
4. Compare against `design/screens/<Screen>.dc.html`: same sections, order, copy, components. Take screenshots at 390×844 and 1280×900 with `page.screenshot` and attach them to the PR.
5. Run axe (`@axe-core/playwright`, added in spec 004) on every page you touch: zero violations.
