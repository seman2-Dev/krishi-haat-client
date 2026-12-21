import { defineConfig } from '@playwright/test';

const APP = 'http://127.0.0.1:3100';
const MOCK = 'http://127.0.0.1:5055';

/**
 * E2E runs against a PRODUCTION build (`next build` + `next start`) and a tiny mock API (e2e/mock-api.mjs).
 * It proves client behaviour only; it is NOT verification of the real krishihaat-server.
 */
export default defineConfig({
  testDir: './e2e/mock',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: APP, screenshot: 'off', trace: 'off' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: [
    { command: 'node e2e/mock-api.mjs', url: `${MOCK}/health`, reuseExistingServer: false, timeout: 30_000, ignoreHTTPSErrors: true },
    {
      command: 'npx next build && npx next start -p 3100 -H 127.0.0.1',
      url: APP,
      timeout: 300_000,
      reuseExistingServer: false,
      env: { API_ORIGIN: MOCK, NEXT_PUBLIC_API_URL: MOCK, NEXT_PUBLIC_APP_URL: APP, ENABLE_STYLEGUIDE: 'true' },
    },
  ],
});
