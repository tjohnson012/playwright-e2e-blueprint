import React, { createContext, useContext, useMemo, useState } from 'react';
import { api, type AuthUser, type Product, type ShippingDetails } from './api';

export interface CartLine {
  product: Product;
  quantity: number;
}

interface StoreValue {
  user: AuthUser | null;
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  checkout: (shipping: ShippingDetails) => Promise<{ id: string; total: number }>;
}

const StoreContext = createContext<StoreValue | null>(null);

// Auth token lives in localStorage so Playwright's storageState can capture and
// replay it — this is exactly what the storageState fixture demonstrates.
function readUser(): AuthUser | null {
  const raw = localStorage.getItem('auth.user');
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readUser);
  const [cart, setCart] = useState<CartLine[]>([]);

  const value = useMemo<StoreValue>(() => {
    const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
    const cartTotal =
      Math.round(cart.reduce((s, l) => s + l.product.price * l.quantity, 0) * 100) / 100;

    return {
      user,
      cart,
      cartCount,
      cartTotal,
      async login(username, password) {
        const { token, user: authUser } = await api.login(username, password);
        localStorage.setItem('auth.token', token);
        localStorage.setItem('auth.user', JSON.stringify(authUser));
        setUser(authUser);
      },
      logout() {
        localStorage.removeItem('auth.token');
        localStorage.removeItem('auth.user');
        setUser(null);
        setCart([]);
      },
      addToCart(product) {
        setCart((prev) => {
          const existing = prev.find((l) => l.product.id === product.id);
          if (existing) {
            return prev.map((l) =>
              l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l,
            );
          }
          return [...prev, { product, quantity: 1 }];
        });
      },
      removeFromCart(productId) {
        setCart((prev) => prev.filter((l) => l.product.id !== productId));
      },
      async checkout(shipping) {
        const items = cart.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
        }));
        const { order } = await api.placeOrder(items, shipping);
        setCart([]);
        return order;
      },
    };
  }, [user, cart]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
