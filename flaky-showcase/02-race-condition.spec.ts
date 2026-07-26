import { test, expect } from '../tests/fixtures/test';
import { PRODUCTS } from '../tests/support/constants';

/**
 * PAIR 2 — Reading state through a one-shot getter vs. a web-first assertion.
 *
 * Clicking "Add to cart" updates React state, which re-renders the header badge
 * on a later microtask/frame. The flaky spec reads the DOM once via `evaluate` —
 * a single, non-retrying snapshot that races the re-render. The stable spec uses
 * `toHaveText`, which polls the DOM until the badge actually reflects the change.
 *
 * (The read is deliberately written with `evaluate` rather than `textContent()`
 * so the anti-pattern survives `eslint --fix` — `prefer-web-first-assertions`
 * would otherwise silently rewrite it into the correct version.)
 */
test.describe('cart badge — snapshot read (flaky)', () => {
  test('asserts the badge with an instantaneous read', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: `Add ${PRODUCTS.aeropress.name} to cart` })
      .click();

    // Anti-pattern: this resolves exactly once, right now. If React hasn't
    // committed the re-render yet, we capture the stale '0' and fail.
    const badge = await page.getByTestId('cart-count').evaluate((el) => el.textContent);
    expect(badge).toBe('1');
  });
});

test.describe('cart badge — web-first assertion (stable)', () => {
  test('waits for the badge to reflect the update', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: `Add ${PRODUCTS.aeropress.name} to cart` })
      .click();

    // Fix: the assertion retries until the badge text matches — no race.
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});
