import { ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useShop } from '../app/shop';
import { formatDate, money } from '../components/format';
import { OrderTotals } from '../components/OrderTotals';
import { EmptyState, MissingPage, PageHeading, useTitle } from '../components/Page';
import type { Order } from '../domain/types';

export function OrdersPage() {
  useTitle('История заказов');
  const { orders } = useShop();

  return <div className="wrap page">
    <PageHeading title="История заказов" back={{ to: '/', label: 'Каталог' }} />
    {orders.length ? <ul className="orders-list">
      {orders.map((order) => <li key={order.id}>
        <Link className="order-list-link" to={'/order/' + order.id}>
          <div><h2>Заказ № {order.id}</h2><time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time></div>
          <span>Позиций: {order.lines.length}</span>
          <strong>{money(order.totals.total)}</strong>
          <ArrowUpRight size={22} aria-hidden="true" />
        </Link>
      </li>)}
    </ul> : <EmptyState title="У вас пока нет заказов"><Link className="button" to="/">Перейти в каталог</Link></EmptyState>}
  </div>;
}

function OrderDetails({ order }: { order: Order }) {
  const title = 'Заказ № ' + order.id;
  useTitle(title);
  const { customer, lines, createdAt, totals } = order;

  return <div className="wrap page">
    <PageHeading title={title} back={{ to: '/orders', label: 'История заказов' }}>
      <time dateTime={createdAt}>{formatDate(createdAt)}</time>
    </PageHeading>
    <div className="purchase-layout">
      <div className="order-details">
        <section className="form-panel">
          <h2>Состав заказа</h2>
          <ul className="receipt-list">{lines.map((line) => <li key={line.productId}>
            <div><strong>{line.title}</strong><p>{line.author}</p><p>{line.quantity} шт. × {money(line.unitPrice)}</p></div>
            <strong>{money(line.quantity * line.unitPrice)}</strong>
          </li>)}</ul>
        </section>
        <section className="form-panel">
          <h2>Покупатель</h2>
          <dl className="customer-info">
            <div><dt>Имя</dt><dd>{customer.name}</dd></div>
            <div><dt>Email</dt><dd>{customer.email}</dd></div>
            <div><dt>Телефон</dt><dd>{customer.phone}</dd></div>
            <div><dt>Получение</dt><dd>{customer.fulfillment.method === 'pickup' ? 'Самовывоз' : 'Доставка'}</dd></div>
            {customer.fulfillment.method === 'delivery' && <>
              <div><dt>Город</dt><dd>{customer.fulfillment.city}</dd></div>
              <div><dt>Адрес</dt><dd>{customer.fulfillment.address}</dd></div>
            </>}
            {customer.comment && <div><dt>Комментарий</dt><dd>{customer.comment}</dd></div>}
          </dl>
        </section>
      </div>
      <OrderTotals totals={totals}><Link className="button wide" to="/">Вернуться в каталог</Link></OrderTotals>
    </div>
  </div>;
}

export function OrderPage() {
  const { id } = useParams();
  const { orders } = useShop();
  const order = orders.find((item) => item.id === id);
  return order ? <OrderDetails order={order} />
    : <MissingPage title="Заказ не найден" to="/orders" label="Перейти к истории заказов" />;
}
