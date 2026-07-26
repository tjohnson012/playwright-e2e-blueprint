import type { Route } from '@playwright/test';
import { test, expect } from '../tests/fixtures/test';
import { PRODUCTS } from '../tests/support/constants';

/**
 * PAIR 4 — Positional (nth) locator vs. accessible-name locator.
 *
 * A JSON API makes no promise about array ordering. We simulate that by shuffling
 * the products response. The flaky spec clicks the "3rd card" and assumes it's the
 * kettle — true only while the seed order happens to hold. The stable spec targets
 * the button by its accessible name, so it hits the right product no matter how the
 * cards are ordered.
 */
const shuffleCatalog = async (route: Route) => {
  const response = await route.fetch();
  const body = (await response.json()) as { products: unknown[] };
  body.products.sort(() => Math.random() - 0.5);
  await route.fulfill({ response, json: body });
};

test.describe('add to cart — positional locator (flaky)', () => {
  test('adds the "third" product and expects the kettle', async ({ page }) => {
    await page.route('**/api/products', shuffleCatalog);
    await page.goto('/');

    // Anti-pattern: index into the DOM by position. When the catalog order shifts,
    // nth(2) is a different product entirely.
    await page.getByTestId('product-card').nth(2).getByRole('button').click();
    await page.getByRole('link', { name: 'Cart' }).click();
    await expect(page.getByTestId('cart-row')).toContainText(PRODUCTS.kettle.name);
  });
});

test.describe('add to cart — accessible-name locator (stable)', () => {
  test('adds the kettle by its accessible name', async ({ page }) => {
    await page.route('**/api/products', shuffleCatalog);
    await page.goto('/');

    // Fix: address the element by what the user sees, independent of DOM order.
    await page
      .getByRole('button', { name: `Add ${PRODUCTS.kettle.name} to cart` })
      .click();
    await page.getByRole('link', { name: 'Cart' }).click();
    await expect(page.getByTestId('cart-row')).toContainText(PRODUCTS.kettle.name);
  });
});
