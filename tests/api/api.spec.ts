import { test, expect } from '../fixtures/test';
import { USERS, PRODUCTS, VALID_SHIPPING } from '../support/constants';

/**
 * API-level coverage plus network interception.
 *
 * The typed `api` fixture (ApiClient over an APIRequestContext) drives the JSON
 * API directly — orders of magnitude faster and less brittle than asserting the
 * same rules through the UI. The final two specs flip the direction: they mock
 * the products endpoint at the network boundary with `page.route` to prove the
 * SPA both renders injected data and degrades gracefully on failure, with no
 * dependence on real server state.
 */
test.describe('API @regression', () => {
  test('serves the deterministic product catalog', async ({ api }) => {
    const products = await api.listProducts();
    expect(products).toHaveLength(6);

    const kettle = products.find((p) => p.id === PRODUCTS.kettle.id);
    expect(kettle).toMatchObject({
      name: PRODUCTS.kettle.name,
      price: PRODUCTS.kettle.price,
    });
  });

  test('reports health', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  test('returns 404 for an unknown product', async ({ request }) => {
    const res = await request.get('/api/products/does-not-exist');
    expect(res.status()).toBe(404);
    expect(await res.json()).toMatchObject({ error: 'Product not found.' });
  });

  test('issues a token for valid credentials and rejects bad ones', async ({
    request,
  }) => {
    const ok = await request.post('/api/login', {
      data: { username: USERS.shopper.username, password: USERS.shopper.password },
    });
    expect(ok.status()).toBe(200);
    expect((await ok.json()).token).toMatch(/^demo-token\./);

    const bad = await request.post('/api/login', {
      data: { username: USERS.shopper.username, password: 'nope' },
    });
    expect(bad.status()).toBe(401);
    expect(await bad.json()).toMatchObject({ error: 'Invalid username or password.' });
  });

  test('requires authentication to place an order', async ({ api }) => {
    // No login() call, so the client sends no bearer token.
    const res = await api.placeOrder(
      [{ productId: PRODUCTS.aeropress.id, quantity: 1 }],
      VALID_SHIPPING,
    );
    expect(res.status()).toBe(401);
    expect(await res.json()).toMatchObject({ error: 'Authentication required.' });
  });

  test('places a valid order and returns a receipt', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    // Beans have deep stock (40), so this stays safe under retries/parallelism.
    const res = await api.placeOrder(
      [{ productId: 'p-beans', quantity: 1 }],
      VALID_SHIPPING,
    );
    expect(res.status()).toBe(201);

    const { order } = await res.json();
    expect(order.id).toMatch(/^ORD-\d+$/);
    expect(order.total).toBe(18.5);
  });

  test('rejects an order with missing shipping fields', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    const res = await api.placeOrder([{ productId: 'p-beans', quantity: 1 }], {
      fullName: 'Sam Shopper',
    });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.fields).toEqual(
      expect.arrayContaining(['email', 'address', 'city', 'zip']),
    );
  });

  test('rejects an order with a malformed email', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    const res = await api.placeOrder([{ productId: 'p-beans', quantity: 1 }], {
      ...VALID_SHIPPING,
      email: 'not-an-email',
    });
    expect(res.status()).toBe(422);
    expect(await res.json()).toMatchObject({
      error: 'A valid email address is required.',
    });
  });

  test('rejects an empty order', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    const res = await api.placeOrder([], VALID_SHIPPING);
    expect(res.status()).toBe(422);
    expect(await res.json()).toMatchObject({ error: 'Your cart is empty.' });
  });

  test('refuses to oversell stock', async ({ api }) => {
    await api.login(USERS.shopper.username, USERS.shopper.password);
    // Requesting more than exists returns 409 without mutating stock.
    const res = await api.placeOrder(
      [{ productId: 'p-grinder', quantity: 999 }],
      VALID_SHIPPING,
    );
    expect(res.status()).toBe(409);
    expect(await res.json()).toMatchObject({ error: /Not enough stock/ });
  });
});

test.describe('Network interception @regression', () => {
  test('renders catalog data injected at the network boundary', async ({
    page,
    productsPage,
  }) => {
    await page.route('**/api/products', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          products: [
            {
              id: 'p-mock',
              name: 'Chemex Six-Cup Brewer',
              description: 'Injected by the test, never touched the server.',
              price: 49,
              stock: 3,
              category: 'Brewing',
            },
          ],
        }),
      });
    });

    await productsPage.goto();
    await expect(productsPage.cards).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Chemex Six-Cup Brewer' })).toBeVisible();
  });

  test('degrades gracefully when the catalog endpoint fails', async ({
    page,
    productsPage,
  }) => {
    await page.route('**/api/products', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Upstream unavailable.' }),
      });
    });

    await page.goto('/');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('load the catalog');
    await expect(alert).toContainText('Upstream unavailable.');
    // The heading never renders because the page short-circuits to the error state.
    await expect(productsPage.heading).toHaveCount(0);
  });
});
