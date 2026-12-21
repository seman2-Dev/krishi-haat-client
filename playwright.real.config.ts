import { defineConfig } from '@playwright/test';

const APP = 'http://localhost:3101';
const API = 'http://127.0.0.1:5056';
const SERVER_DIR = process.env.KRISHIHAAT_SERVER_DIR ?? '../krishihaat-server';

/**
 * REAL-SERVER-CODE integration run: Chromium -> production build of this client -> real krishihaat-server code (in-memory stand-in storage).
 * Evidence level: LOCAL-RUNTIME (stand-in). Not MongoDB, not Atlas, not Google, not deployed.
 */
export default defineConfig({
  testDir: './e2e/real',
  testMatch: '**/*.spec.ts',
  timeout: 45_000,
  workers: 1, // one shared in-memory server: keep tests serial
  reporter: [['list']],
  use: { baseURL: APP, screenshot: 'off', trace: 'off' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: [
    {
      command: `${SERVER_DIR}/node_modules/.bin/vitest run -c e2e/real/vitest.harness.config.mts`,
      url: 'http://127.0.0.1:5057', // answers only after the seed data exists
      timeout: 120_000,
      reuseExistingServer: false,
      env: { KRISHIHAAT_SERVER_DIR: SERVER_DIR, REAL_SERVER_PORT: '5056', E2E_CLIENT_ORIGIN: APP },
    },
    {
      command: 'npx next build && npx next start -p 3101',
      url: APP,
      timeout: 300_000,
      reuseExistingServer: false,
      env: { API_ORIGIN: API, NEXT_PUBLIC_API_URL: API, NEXT_PUBLIC_APP_URL: APP },
    },
  ],
});
