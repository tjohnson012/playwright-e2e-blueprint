// Thin typed fetch wrapper. Kept dependency-free on purpose so the app boots
// instantly in CI. All calls are same-origin (/api/*), served by the Express host.

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
}

export interface AuthUser {
  username: string;
  name: string;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  zip: string;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth.token');
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (body as { error?: string }).error ?? `Request failed (${res.status})`,
    );
  }
  return body as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; user: AuthUser }>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  listProducts: () => request<{ products: Product[] }>('/api/products'),
  getProduct: (id: string) => request<{ product: Product }>(`/api/products/${id}`),
  placeOrder: (
    items: { productId: string; quantity: number }[],
    shipping: ShippingDetails,
  ) =>
    request<{ order: { id: string; total: number } }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ items, shipping }),
    }),
};
