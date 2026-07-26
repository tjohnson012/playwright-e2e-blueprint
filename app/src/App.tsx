import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import { LoginPage } from './pages/LoginPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';

function Header() {
  const { user, cartCount, logout } = useStore();
  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Beanshop home">
        ☕ Beanshop
      </Link>
      <nav aria-label="Primary">
        <Link to="/">Products</Link>
        <Link to="/cart" aria-label="Cart">
          Cart
          <span data-testid="cart-count" className="cart-badge">
            {cartCount}
          </span>
        </Link>
        {user ? (
          <>
            <span data-testid="greeting">Hi, {user.name}</span>
            <button type="button" onClick={logout}>
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </nav>
    </header>
  );
}

/** Guards checkout: unauthenticated users are bounced to /login, preserving intent. */
function RequireAuth({ children }: { children: JSX.Element }) {
  const { user } = useStore();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export function App() {
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <CheckoutPage />
              </RequireAuth>
            }
          />
          <Route path="/order/:id" element={<OrderConfirmationPage />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>Beanshop is a deterministic demo app for the Playwright E2E Blueprint.</p>
      </footer>
    </div>
  );
}
