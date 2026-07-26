import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Isolated config for the flaky-test case study (`npm run flaky`).
 *
 * This suite is DELIBERATELY unreliable — it ships the anti-patterns so you can
 * watch them fail, then see the stabilized counterpart pass. It is kept out of
 * the main run (the primary config's testDir is ./tests) so it can never turn the
 * real gate red.
 *
 * Choices that matter here:
 *  - `retries: 0` — retries would mask exactly the flakiness we're demonstrating.
 *  - `workers: 1` + `fullyParallel: false` — the order-dependence example needs a
 *    predictable execution order to make its coupling reproducible, and it keeps
 *    the shared in-memory server from being mutated by two specs at once.
 *  - `trace: 'retain-on-failure'` — every flaky failure ships a full trace you can
 *    open to see the race in the timeline.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: __dirname,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: [
    ['html', { outputFolder: path.join(__dirname, 'flaky-report'), open: 'never' }],
    ['list'],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run start',
    cwd: path.resolve(__dirname, '..'),
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
