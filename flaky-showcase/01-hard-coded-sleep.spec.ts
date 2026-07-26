import type { Route } from '@playwright/test';
import { test, expect } from '../tests/fixtures/test';

/**
 * PAIR 1 — Hard-coded sleep vs. web-first assertion.
 *
 * Both specs face the same reality: the catalog is fetched asynchronously with
 * unpredictable latency. The flaky one *guesses* how long that takes with a fixed
 * sleep; the stable one lets Playwright's auto-retrying assertion wait for the
 * actual condition. We inject network jitter so the failure is reproducible, not
 * a once-in-a-blue-moon CI ghost.
 */
const jitter = async (route: Route) => {
  await new Promise((r) => setTimeout(r, 100 + Math.random() * 500));
  await route.continue();
};

test.describe('catalog load — hard-coded sleep (flaky)', () => {
  test('reads the catalog after a fixed pause', async ({ page }) => {
    await page.route('**/api/products', jitter);
    await page.goto('/');

    // Anti-pattern: assume the fetch finishes within 250ms, then snapshot with a
    // near-zero assertion timeout so there is no auto-wait to save us.
    await page.waitForTimeout(250);
    await expect(page.getByTestId('product-card')).toHaveCount(6, { timeout: 150 });
  });
});

test.describe('catalog load — web-first assertion (stable)', () => {
  test('waits for the catalog to actually render', async ({ page }) => {
    await page.route('**/api/products', jitter);
    await page.goto('/');

    // Fix: assert the condition itself. `toHaveCount` polls until it's true (up to
    // the expect timeout), so it rides out any amount of network jitter.
    await expect(page.getByTestId('product-card')).toHaveCount(6);
  });
});
