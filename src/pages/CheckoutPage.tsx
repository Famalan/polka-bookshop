import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../app/shop';
import { CheckoutForm } from '../components/CheckoutForm';
import { OrderTotals } from '../components/OrderTotals';
import { PageHeading, useTitle } from '../components/Page';
import type { Customer } from '../domain/types';

export function CheckoutPage() {
  useTitle('Оформление заказа');
  const { cart, placeOrder } = useShop();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  async function submit(customer: Customer) {
    setPending(true);
    setError(null);
    const result = await placeOrder(customer);
    setPending(false);
    if ('error' in result) setError(result.error);
    else void navigate('/order/' + result.id);
  }

  return <div className="wrap page">
    <PageHeading title="Оформление заказа" back={{ to: '/cart', label: 'Корзина' }} />
    {!cart.canCheckout && <p className="error-notice">
      {cart.lines.length ? 'Уберите недоступные книги, чтобы оформить заказ.' : 'Корзина пуста.'}{' '}
      <Link to={cart.lines.length ? '/cart' : '/'}>{cart.lines.length ? 'Вернуться в корзину' : 'Перейти в каталог'}</Link>
    </p>}
    <div className="purchase-layout">
      <CheckoutForm disabled={!cart.canCheckout || pending} placeOrder={submit} orderError={error} />
      <OrderTotals totals={cart.totals} />
    </div>
  </div>;
}
