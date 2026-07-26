import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../support/api-client';
import {
  CartPage,
  CheckoutPage,
  LoginPage,
  ProductDetailPage,
  ProductsPage,
} from '../pages';

/**
 * The project-wide `test`. It layers two kinds of fixtures onto Playwright's base:
 *
 *  - `api`: a typed API client backed by a fresh APIRequestContext. Specs use it
 *    to arrange/inspect state through the back door and to write pure API tests.
 *  - Page-object fixtures: each POM is constructed lazily and injected, so specs
 *    read as `async ({ productsPage }) => …` with zero boilerplate.
 *
 * Authenticated specs opt in with `test.use({ storageState: STORAGE_STATE })`
 * (see tests/e2e/purchase.spec.ts) rather than every test paying a login cost.
 */
type Fixtures = {
  api: ApiClient;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<Fixtures>({
  api: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({ baseURL });
    await use(new ApiClient(context));
    await context.dispose();
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect };
