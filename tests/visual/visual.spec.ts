import { test, expect } from '../fixtures/test';

/**
 * Visual regression on deterministic, unauthenticated pages.
 *
 * Baselines are committed alongside the specs and refreshed with
 * `npm run test:update-snapshots`. Animations are disabled and a small
 * `maxDiffPixelRatio` tolerance is set globally (see playwright.config.ts), so
 * these catch real layout/style regressions without flaking on sub-pixel
 * anti-aliasing. We snapshot only pages whose content is fixed by the seed data.
 */
test.describe('Visual regression @regression @visual', () => {
  test('login page matches its baseline', async ({ loginPage, page }) => {
    await loginPage.goto();
    await expect(loginPage.heading).toBeVisible();
    await expect(page).toHaveScreenshot('login.png', { fullPage: true });
  });

  test('product catalog matches its baseline', async ({ productsPage, page }) => {
    await productsPage.goto();
    await expect(productsPage.catalog).toBeVisible();
    await expect(productsPage.cards).toHaveCount(6);
    await expect(page).toHaveScreenshot('catalog.png', { fullPage: true });
  });

  test('empty cart matches its baseline', async ({ cartPage, page }) => {
    await cartPage.goto();
    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(page).toHaveScreenshot('cart-empty.png', { fullPage: true });
  });
});
