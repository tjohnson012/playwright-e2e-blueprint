import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, type Product } from '../lib/api';
import { useStore } from '../lib/store';
import { formatPrice } from '../lib/format';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const { addToCart } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getProduct(id)
      .then(({ product }) => active && setProduct(product))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <section className="panel">
        <p role="alert" className="alert error">
          {error}
        </p>
        <Link to="/">Back to catalog</Link>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="panel">
        <p role="status">Loading…</p>
      </section>
    );
  }

  return (
    <section className="panel narrow">
      <nav aria-label="Breadcrumb">
        <Link to="/">← All products</Link>
      </nav>
      <h1>{product.name}</h1>
      <p className="category">{product.category}</p>
      <p>{product.description}</p>
      <p className="price" data-testid="price">
        {formatPrice(product.price)}
      </p>
      <p className="muted" data-testid="stock">
        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
      </p>
      {product.stock > 0 ? (
        <button
          type="button"
          onClick={() => {
            addToCart(product);
            setAdded(true);
          }}
        >
          Add to cart
        </button>
      ) : (
        <button type="button" disabled aria-disabled="true">
          Out of stock
        </button>
      )}
      {added && (
        <p role="status" className="alert success">
          Added to your cart.
        </p>
      )}
    </section>
  );
}
