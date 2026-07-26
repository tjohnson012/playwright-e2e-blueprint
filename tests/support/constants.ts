import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Where the authenticated storageState is written by the setup project. */
export const STORAGE_STATE = path.resolve(__dirname, '../../.auth/shopper.json');

/** NON-SECRET seeded credentials — mirror app/server/data.ts. */
export const USERS = {
  shopper: { username: 'shopper', password: 'Password123!', name: 'Sam Shopper' },
} as const;

/** A known-good product used across purchase-flow specs (plenty of stock). */
export const PRODUCTS = {
  kettle: { id: 'p-kettle', name: 'Fellow Stagg EKG Kettle', price: 165.0 },
  aeropress: { id: 'p-aeropress', name: 'AeroPress Go Coffee Maker', price: 39.95 },
  outOfStock: { id: 'p-scale', name: 'Acaia Pearl Brewing Scale' },
} as const;

/** A valid shipping address reused by checkout specs. */
export const VALID_SHIPPING = {
  fullName: 'Sam Shopper',
  email: 'sam@example.com',
  address: '18 Roastery Lane',
  city: 'Portland',
  zip: '97201',
} as const;
