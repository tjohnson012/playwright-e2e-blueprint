import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { formatPrice } from '../lib/format';
import type { ShippingDetails } from '../lib/api';

type Field = keyof ShippingDetails;

const FIELDS: { name: Field; label: string; type?: string }[] = [
  { name: 'fullName', label: 'Full name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'address', label: 'Street address' },
  { name: 'city', label: 'City' },
  { name: 'zip', label: 'ZIP / Postal code' },
];

const EMPTY: ShippingDetails = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  zip: '',
};
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function CheckoutPage() {
  const { cart, cartTotal, checkout } = useStore();
  const navigate = useNavigate();
  const [values, setValues] = useState<ShippingDetails>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [pending, setPending] = useState(false);

  if (cart.length === 0) {
    return (
      <section className="panel">
        <h1>Checkout</h1>
        <p data-testid="empty-cart">Your cart is empty.</p>
        <Link to="/">Browse products</Link>
      </section>
    );
  }

  function validate(): boolean {
    const next: Partial<Record<Field, string>> = {};
    for (const { name, label } of FIELDS) {
      if (!values[name].trim()) next[name] = `${label} is required.`;
    }
    if (values.email.trim() && !isEmail(values.email)) {
      next.email = 'Enter a valid email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setPending(true);
    try {
      const order = await checkout(values);
      navigate(`/order/${order.id}`, { state: { order } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Order failed.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel narrow">
      <h1>Checkout</h1>
      <p className="cart-total">
        Order total:{' '}
        <strong data-testid="checkout-total">{formatPrice(cartTotal)}</strong>
      </p>
      <form onSubmit={onSubmit} noValidate aria-label="Shipping details">
        {submitError && (
          <p role="alert" className="alert error">
            {submitError}
          </p>
        )}
        {FIELDS.map(({ name, label, type }) => {
          const errId = `${name}-error`;
          return (
            <label key={name}>
              {label}
              <input
                name={name}
                type={type ?? 'text'}
                value={values[name]}
                aria-invalid={errors[name] ? 'true' : undefined}
                aria-describedby={errors[name] ? errId : undefined}
                onChange={(e) => setValues((v) => ({ ...v, [name]: e.target.value }))}
              />
              {errors[name] && (
                <span id={errId} role="alert" className="field-error">
                  {errors[name]}
                </span>
              )}
            </label>
          );
        })}
        <button type="submit" disabled={pending}>
          {pending ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </section>
  );
}
