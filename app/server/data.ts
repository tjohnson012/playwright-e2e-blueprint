/**
 * Deterministic seed data for the demo shop. Everything the tests assert against
 * lives here so the app is reproducible: same products, same users, same prices
 * on every boot. State is held in memory and can be reset via POST /api/test/reset.
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
}

export interface User {
  username: string;
  password: string;
  name: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface Order {
  id: string;
  username: string;
  items: OrderItem[];
  total: number;
  shipping: {
    fullName: string;
    email: string;
    address: string;
    city: string;
    zip: string;
  };
  createdAt: string;
}

// NON-SECRET demo credentials. Documented in README + .env.example.
export const SEED_USERS: User[] = [
  { username: 'shopper', password: 'Password123!', name: 'Sam Shopper' },
  { username: 'admin', password: 'Admin123!', name: 'Alex Admin' },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'p-aeropress',
    name: 'AeroPress Go Coffee Maker',
    description: 'Portable immersion brewer that makes a smooth cup in under a minute.',
    price: 39.95,
    stock: 12,
    category: 'Brewing',
  },
  {
    id: 'p-grinder',
    name: 'Comandante C40 Hand Grinder',
    description: 'Precision conical burr grinder with a nitride-treated steel burr set.',
    price: 289.0,
    stock: 5,
    category: 'Grinders',
  },
  {
    id: 'p-kettle',
    name: 'Fellow Stagg EKG Kettle',
    description: 'Temperature-controlled gooseneck kettle for pour-over precision.',
    price: 165.0,
    stock: 8,
    category: 'Kettles',
  },
  {
    id: 'p-scale',
    name: 'Acaia Pearl Brewing Scale',
    description:
      'Fast, accurate brewing scale with built-in timer and flow-rate readout.',
    price: 150.0,
    stock: 0, // intentionally out of stock — exercises the disabled add-to-cart path
    category: 'Accessories',
  },
  {
    id: 'p-beans',
    name: 'Single-Origin Ethiopia Yirgacheffe',
    description: '250g of washed, floral, citrus-forward beans roasted to order.',
    price: 18.5,
    stock: 40,
    category: 'Beans',
  },
  {
    id: 'p-carafe',
    name: 'Hario V60 Range Server',
    description: 'Heatproof glass carafe that pairs with the classic V60 dripper.',
    price: 24.0,
    stock: 20,
    category: 'Brewing',
  },
];

/** A fresh, deep-cloned copy of the seed so a reset fully restores state. */
export function freshState() {
  return {
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    orders: [] as Order[],
  };
}
