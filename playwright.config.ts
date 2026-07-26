import { defineConfig, devices, type ReporterDescription } from '@playwright/test';

/**
 * Central Playwright configuration.
 *
 * Design decisions worth calling out:
 *  - A dedicated `setup` project authenticates once and writes storageState;
 *    every browser project declares `dependencies: ['setup']` so auth is reused
 *    instead of re-typing a login form in every spec.
 *  - `trace: 'on-first-retry'` keeps runs fast but captures a full trace the
 *    moment a test is flaky enough to be retried — the best cost/insight trade.
 *  - `webServer` builds and boots the demo shop automatically, so `npx playwright
 *    test` is the single entry point locally and in CI.
 *  - The config is shard-ready: pass `--shard=1/3` in CI with no code changes.
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';
const isCI = !!process.env.CI;

const reporters: ReporterDescription[] = [['html', { open: 'never' }], ['list']];
if (isCI) reporters.push(['github']);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    // A tiny tolerance absorbs sub-pixel anti-aliasing noise without hiding
    // real regressions.
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },
  reporter: reporters,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: 'npm run start',
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
