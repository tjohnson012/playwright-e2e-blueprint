import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type Product } from '../lib/api';
import { useStore } from '../lib/store';
import { formatPrice } from '../lib/format';

export function ProductsPage() {
  const { addToCart } = useStore();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .listProducts()
      .then(({ products }) => active && setProducts(products))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <section className="panel">
        <p role="alert" className="alert error">
          We couldn’t load the catalog. {error}
        </p>
      </section>
    );
  }

  if (!products) {
    return (
      <section className="panel">
        <p role="status">Loading products…</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h1>Coffee gear</h1>
      <ul className="product-grid" aria-label="Product catalog">
        {products.map((product) => (
          <li key={product.id} className="product-card" data-testid="product-card">
            <h2>
              <Link to={`/products/${product.id}`}>{product.name}</Link>
            </h2>
            <p className="muted">{product.description}</p>
            <p className="price" data-testid="price">
              {formatPrice(product.price)}
            </p>
            {product.stock > 0 ? (
              <button type="button" onClick={() => addToCart(product)}>
                Add {product.name} to cart
              </button>
            ) : (
              <button type="button" disabled aria-disabled="true">
                Out of stock
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
