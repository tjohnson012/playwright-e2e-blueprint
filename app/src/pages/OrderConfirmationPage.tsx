import { Link, useLocation, useParams } from 'react-router-dom';
import { formatPrice } from '../lib/format';

export function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const order = (location.state as { order?: { id: string; total: number } } | null)
    ?.order;

  return (
    <section className="panel narrow">
      <h1>Order confirmed</h1>
      <p role="status" className="alert success">
        Thank you! Your order is on its way.
      </p>
      <dl className="summary">
        <dt>Order number</dt>
        <dd data-testid="order-id">{order?.id ?? id}</dd>
        {order && (
          <>
            <dt>Total charged</dt>
            <dd data-testid="order-total">{formatPrice(order.total)}</dd>
          </>
        )}
      </dl>
      <Link to="/">Continue shopping</Link>
    </section>
  );
}
