import { test, expect } from '../fixtures/test';
import { STORAGE_STATE, PRODUCTS, VALID_SHIPPING } from '../support/constants';

/**
 * The hero flow: browse → product detail → add to cart → cart → checkout →
 * confirmation, end to end, as the authenticated shopper.
 *
 * These specs opt into the saved session with `test.use({ storageState })` so we
 * never pay the login cost here — auth is proven once in auth.spec / auth.setup.
 * Navigation is done through in-app links and buttons (client-side routing) so
 * the React cart state survives between steps; a full `page.goto` would remount
 * the SPA and drop the cart, which is exactly the kind of subtle bug good E2E
 * coverage should model rather than paper over.
 */
test.use({ storageState: STORAGE_STATE });

test.describe('Shopping and checkout', () => {
  test('completes a purchase from catalog to confirmation @smoke', async ({
    productsPage,
    productDetailPage,
    cartPage,
    checkoutPage,
    page,
  }) => {
    await test.step('browse the catalog as a signed-in shopper', async () => {
      await productsPage.goto();
      await expect(productsPage.cards).toHaveCount(6);
      await expect(productsPage.greeting).toHaveText(`Hi, ${VALID_SHIPPING.fullName}`);
      await productsPage.expectCartCount(0);
    });

    await test.step('open a product detail page and add it to the cart', async () => {
      await productsPage.openProduct(PRODUCTS.kettle.name);
      await expect(productDetailPage.heading).toHaveText(PRODUCTS.kettle.name);
      await expect(productDetailPage.stock).toHaveText('8 in stock');
      await productDetailPage.addToCart();
      await expect(productDetailPage.addedConfirmation).toBeVisible();
      await productDetailPage.expectCartCount(1);
    });

    await test.step('add a second product from the catalog grid', async () => {
      await productDetailPage.productsLink.click();
      await expect(productsPage.heading).toBeVisible();
      await productsPage.addToCart(PRODUCTS.aeropress.name);
      await productsPage.expectCartCount(2);
    });

    let cartTotal = '';

    await test.step('review the cart', async () => {
      await productsPage.openCart();
      await expect(cartPage.heading).toBeVisible();
      await expect(cartPage.rows).toHaveCount(2);
      await expect(cartPage.row(PRODUCTS.kettle.name)).toBeVisible();
      await expect(cartPage.row(PRODUCTS.aeropress.name)).toBeVisible();
      // 165.00 + 39.95
      await expect(cartPage.total).toHaveText('$204.95');
      cartTotal = (await cartPage.total.textContent()) ?? '';
    });

    await test.step('proceed to checkout with the total carried over', async () => {
      await cartPage.checkout();
      await expect(checkoutPage.heading).toBeVisible();
      await expect(checkoutPage.total).toHaveText(cartTotal);
      await checkoutPage.fillShipping(VALID_SHIPPING);
      await checkoutPage.placeOrder();
    });

    await test.step('see the order confirmation', async () => {
      await expect(page).toHaveURL(/\/order\/ORD-\d+$/);
      await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
      await expect(page.getByTestId('order-id')).toHaveText(/^ORD-\d+$/);
      await expect(page.getByTestId('order-total')).toHaveText(cartTotal);
      // The cart badge resets once the order clears.
      await checkoutPage.expectCartCount(0);
    });
  });

  test('keeps a single line item and increments quantity on re-add @regression', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.goto();
    await productsPage.addToCart(PRODUCTS.aeropress.name);
    await productsPage.addToCart(PRODUCTS.aeropress.name);
    await productsPage.expectCartCount(2);

    await productsPage.openCart();
    await expect(cartPage.rows).toHaveCount(1);
    await expect(
      cartPage.row(PRODUCTS.aeropress.name).getByTestId('cart-qty'),
    ).toHaveText('2');
    await expect(cartPage.total).toHaveText('$79.90');
  });

  test('removes an item and empties the cart @regression', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.goto();
    await productsPage.addToCart(PRODUCTS.kettle.name);
    await productsPage.openCart();
    await expect(cartPage.row(PRODUCTS.kettle.name)).toBeVisible();

    await cartPage.removeItem(PRODUCTS.kettle.name);

    await expect(cartPage.emptyMessage).toHaveText('Your cart is empty.');
    await cartPage.expectCartCount(0);
  });

  test('disables add-to-cart for out-of-stock products @regression', async ({
    productDetailPage,
  }) => {
    await productDetailPage.goto(PRODUCTS.outOfStock.id);
    await expect(productDetailPage.heading).toHaveText(PRODUCTS.outOfStock.name);
    await expect(productDetailPage.stock).toHaveText('Out of stock');
    await expect(productDetailPage.outOfStockButton).toBeDisabled();
    await expect(productDetailPage.addToCartButton).toHaveCount(0);
  });
});
