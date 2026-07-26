import { test, expect } from '../fixtures/test';
import { STORAGE_STATE, PRODUCTS, VALID_SHIPPING } from '../support/constants';

/**
 * Checkout form validation. Runs authenticated (checkout is behind RequireAuth)
 * with a single item in the cart so the shipping form renders. Assertions target
 * the exact messages a customer reads, matched via the `alert` role — that keeps
 * them refactor-proof and honest about the real user experience.
 */
test.use({ storageState: STORAGE_STATE });

test.beforeEach(async ({ productsPage, cartPage }) => {
  await productsPage.goto();
  await productsPage.addToCart(PRODUCTS.aeropress.name);
  await productsPage.openCart();
  await cartPage.checkout();
});

test.describe('Checkout validation', () => {
  test('flags every required field on an empty submit @regression', async ({
    checkoutPage,
    page,
  }) => {
    await expect(checkoutPage.heading).toBeVisible();
    await checkoutPage.placeOrder();

    await test.step('each field surfaces its own required-message', async () => {
      await expect(checkoutPage.fieldError('Full name is required.')).toBeVisible();
      await expect(checkoutPage.fieldError('Email is required.')).toBeVisible();
      await expect(checkoutPage.fieldError('Street address is required.')).toBeVisible();
      await expect(checkoutPage.fieldError('City is required.')).toBeVisible();
      await expect(
        checkoutPage.fieldError('ZIP / Postal code is required.'),
      ).toBeVisible();
    });

    await test.step('the fields are marked invalid for assistive tech', async () => {
      await expect(checkoutPage.fullName).toHaveAttribute('aria-invalid', 'true');
      await expect(checkoutPage.email).toHaveAttribute('aria-invalid', 'true');
    });

    // No navigation — the customer is still on the checkout page.
    await expect(page).toHaveURL(/\/checkout$/);
  });

  test('rejects a malformed email address @regression', async ({ checkoutPage }) => {
    await checkoutPage.fillShipping({ ...VALID_SHIPPING, email: 'not-an-email' });
    await checkoutPage.placeOrder();

    await expect(checkoutPage.fieldError('Enter a valid email address.')).toBeVisible();
    await expect(checkoutPage.email).toHaveAttribute('aria-invalid', 'true');
    // The other fields were valid, so only the email error is present.
    await expect(checkoutPage.fullName).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('clears errors once the form is corrected and places the order @regression', async ({
    checkoutPage,
    page,
  }) => {
    await test.step('trigger validation errors first', async () => {
      await checkoutPage.placeOrder();
      await expect(checkoutPage.fieldError('Full name is required.')).toBeVisible();
    });

    await test.step('correct every field and resubmit', async () => {
      await checkoutPage.fillShipping(VALID_SHIPPING);
      await checkoutPage.placeOrder();
    });

    await expect(page).toHaveURL(/\/order\/ORD-\d+$/);
    await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
  });
});
