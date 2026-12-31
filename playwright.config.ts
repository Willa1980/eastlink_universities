import { defineConfig } from '@playwright/test'

const externalBase = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: externalBase || 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  // When E2E_BASE_URL is set (e.g. a running dev server), Playwright does not
  // manage its own server and targets the provided URL instead.
  webServer: externalBase
    ? undefined
    : {
        command: 'npm run start -- -H 127.0.0.1 -p 3100',
        port: 3100,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
        env: { RATE_LIMIT_DISABLED: 'true' },
      },
})
