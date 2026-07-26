import { test, expect } from '../tests/fixtures/test';
import { USERS, PRODUCTS, VALID_SHIPPING } from '../tests/support/constants';

/**
 * PAIR 3 — Shared mutable server state vs. hermetic isolation.
 *
 * The demo server holds stock in memory. The flaky block has a "buy" test that
 * mutates that stock and an assertion test that hard-codes the pristine value —
 * so the second test's result depends on whether the first already ran. Passes
 * alone, fails after the purchase. The stable block resets the server to seed
 * before each test, so every spec starts from the same known world regardless of
 * order or what ran before it.
 */
test.describe('stock display — order-dependent (flaky)', () => {
  test('a shopper buys two kettles', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    const res = await api.placeOrder(
      [{ productId: PRODUCTS.kettle.id, quantity: 2 }],
      VALID_SHIPPING,
    );
    expect(res.status()).toBe(201);
  });

  test('kettle detail shows full stock', async ({ productDetailPage }) => {
    await productDetailPage.goto(PRODUCTS.kettle.id);
    // Anti-pattern: hard-codes the seed value, silently assuming no prior test
    // touched this product. The buy test above just made that false.
    await expect(productDetailPage.stock).toHaveText('8 in stock');
  });
});

test.describe('stock display — hermetic (stable)', () => {
  test.beforeEach(async ({ api }) => {
    // Fix: restore the world to its deterministic seed before every test via the
    // guarded /api/test/reset back door. No spec can leak state into another.
    await api.reset();
  });

  test('a shopper buys two kettles', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    const res = await api.placeOrder(
      [{ productId: PRODUCTS.kettle.id, quantity: 2 }],
      VALID_SHIPPING,
    );
    expect(res.status()).toBe(201);
  });

  test('kettle detail shows full stock', async ({ productDetailPage }) => {
    await productDetailPage.goto(PRODUCTS.kettle.id);
    await expect(productDetailPage.stock).toHaveText('8 in stock');
  });
});
