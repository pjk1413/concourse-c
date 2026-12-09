# Tech debt tracker

| Item | Where | Spec to fix |
|---|---|---|
| API runs on in-memory origins only | apps/api/src/server.ts | 003 |
| Web Field select is uncontrolled (defaultValue) | packages/ui Field | 004 |
| e2e needs CHROME_PATH where Playwright can't download browsers | apps/web/playwright.config.ts | 007 |
| design/screens are Design Component markup, not PNGs | design/ | refresh with each design change |
