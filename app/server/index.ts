/**
 * Demo-shop API + static host.
 *
 * A single Express process serves both the built React SPA (app/dist) and a
 * small JSON API under /api. One origin means the tests never fight CORS, and
 * all state is in-memory + seedable, which is what makes the whole suite
 * deterministic. Auth is a deliberately trivial opaque-token scheme — enough to
 * demonstrate storageState reuse, NOT a real security design.
 */
import express, { type NextFunction, type Request, type Response } from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SEED_USERS, freshState, type Order } from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT ?? 3000);

let state = freshState();
let orderSeq = 1000;

const app = express();
app.use(express.json());

// --- helpers -----------------------------------------------------------------

const tokenFor = (username: string) =>
  `demo-token.${Buffer.from(username).toString('base64')}`;

function userFromToken(token: string | undefined) {
  if (!token?.startsWith('demo-token.')) return undefined;
  try {
    const username = Buffer.from(token.slice('demo-token.'.length), 'base64').toString(
      'utf8',
    );
    return SEED_USERS.find((u) => u.username === username);
  } catch {
    return undefined;
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization') ?? '';
  const user = userFromToken(header.replace(/^Bearer\s+/i, ''));
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  (req as Request & { user: typeof user }).user = user;
  next();
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// --- API ---------------------------------------------------------------------

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Test-only hook: restore the world to its seed. Guarded so it can't ship to a
// real deployment. Tests call this for hermetic isolation between specs.
app.post('/api/test/reset', (_req, res) => {
  if (process.env.NODE_ENV === 'production') {
    res.status(403).json({ error: 'Reset is disabled in production.' });
    return;
  }
  state = freshState();
  orderSeq = 1000;
  res.json({ status: 'reset' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body ?? {};
  const user = SEED_USERS.find((u) => u.username === username && u.password === password);
  if (!user) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }
  res.json({
    token: tokenFor(user.username),
    user: { username: user.username, name: user.name },
  });
});

app.get('/api/products', (_req, res) => res.json({ products: state.products }));

app.get('/api/products/:id', (req, res) => {
  const product = state.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ product });
});

app.post('/api/orders', requireAuth, (req, res) => {
  const { items, shipping } = req.body ?? {};
  const user = (req as Request & { user: { username: string } }).user;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(422).json({ error: 'Your cart is empty.' });
    return;
  }

  const required = ['fullName', 'email', 'address', 'city', 'zip'] as const;
  const missing = required.filter((f) => !shipping?.[f]?.toString().trim());
  if (missing.length > 0) {
    res.status(422).json({
      error: `Missing required fields: ${missing.join(', ')}.`,
      fields: missing,
    });
    return;
  }
  if (!isEmail(shipping.email)) {
    res
      .status(422)
      .json({ error: 'A valid email address is required.', fields: ['email'] });
    return;
  }

  let total = 0;
  for (const item of items) {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) {
      res.status(422).json({ error: `Unknown product: ${item.productId}.` });
      return;
    }
    if (product.stock < item.quantity) {
      res.status(409).json({ error: `Not enough stock for ${product.name}.` });
      return;
    }
    total += product.price * item.quantity;
  }

  for (const item of items) {
    const product = state.products.find((p) => p.id === item.productId)!;
    product.stock -= item.quantity;
  }

  const order: Order = {
    id: `ORD-${orderSeq++}`,
    username: user.username,
    items,
    total: Math.round(total * 100) / 100,
    shipping,
    createdAt: new Date().toISOString(),
  };
  state.orders.push(order);
  res.status(201).json({ order });
});

// --- static SPA (built assets) + client-side routing fallback ----------------

app.use(express.static(DIST_DIR));
app.get('*', (_req, res) => res.sendFile(path.join(DIST_DIR, 'index.html')));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.info(`demo-shop listening on http://localhost:${PORT}`);
});
