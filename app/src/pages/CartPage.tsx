import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { formatPrice } from '../lib/format';

export function CartPage() {
  const { cart, cartTotal, removeFromCart } = useStore();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <section className="panel">
        <h1>Your cart</h1>
        <p data-testid="empty-cart">Your cart is empty.</p>
        <Link to="/">Browse products</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <h1>Your cart</h1>
      <table className="cart-table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Qty</th>
            <th scope="col">Price</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cart.map((line) => (
            <tr key={line.product.id} data-testid="cart-row">
              <td>{line.product.name}</td>
              <td data-testid="cart-qty">{line.quantity}</td>
              <td>{formatPrice(line.product.price * line.quantity)}</td>
              <td>
                <button type="button" onClick={() => removeFromCart(line.product.id)}>
                  Remove {line.product.name}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cart-total">
        Total: <strong data-testid="cart-total">{formatPrice(cartTotal)}</strong>
      </p>
      <button type="button" onClick={() => navigate('/checkout')}>
        Proceed to checkout
      </button>
    </section>
  );
}
