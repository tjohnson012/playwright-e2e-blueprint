import { expect, type APIRequestContext } from '@playwright/test';

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  zip: string;
}

/**
 * A small, typed wrapper over Playwright's APIRequestContext.
 *
 * Two jobs:
 *  1. Give API-level specs a readable, intention-revealing surface.
 *  2. Let UI specs seed / inspect state through the back door (faster and more
 *     reliable than driving the UI to arrange preconditions).
 */
export class ApiClient {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  /** Restore the server to its deterministic seed. */
  async reset(): Promise<void> {
    const res = await this.request.post('/api/test/reset');
    expect(res.ok(), 'reset endpoint should succeed').toBeTruthy();
  }

  async login(username: string, password: string): Promise<string> {
    const res = await this.request.post('/api/login', { data: { username, password } });
    expect(res.status(), 'login should return 200').toBe(200);
    const body = (await res.json()) as { token: string };
    this.token = body.token;
    return body.token;
  }

  async listProducts(): Promise<Product[]> {
    const res = await this.request.get('/api/products');
    expect(res.ok()).toBeTruthy();
    return ((await res.json()) as { products: Product[] }).products;
  }

  /**
   * Place an order. Returns the raw response so specs can assert on both the
   * happy path and the various validation/error status codes.
   */
  placeOrder(
    items: { productId: string; quantity: number }[],
    shipping: Partial<ShippingDetails>,
  ) {
    return this.request.post('/api/orders', {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      data: { items, shipping },
    });
  }
}
