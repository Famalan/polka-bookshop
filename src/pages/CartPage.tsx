import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShop } from '../app/shop';
import { BookCover } from '../components/BookCover';
import { money } from '../components/format';
import { OrderTotals } from '../components/OrderTotals';
import { EmptyState, PageHeading, useTitle } from '../components/Page';
import { MAX_QUANTITY } from '../domain/cart';

export function CartPage() {
  useTitle('Корзина');
  const { cart, change, remove } = useShop();
  const [error, setError] = useState<string | null>(null);

  return <div className="wrap page">
    <PageHeading title="Корзина" back={{ to: '/', label: 'Каталог' }} />
    {!cart.lines.length ? <EmptyState title="Корзина пуста">
      <Link className="button" to="/">Перейти в каталог</Link>
    </EmptyState> : <div className="purchase-layout">
      <div>
        <div className="error-notice" role="status">{error}</div>
        <ul className="cart-list">
          {cart.lines.map(({ book, productId, quantity, lineTotal }) => {
            const title = book?.title ?? 'Книга ' + productId;
            return <li className="cart-line" key={productId}>
              {book && <div className="cart-cover"><BookCover book={book} /></div>}
              <div className="cart-copy">
                <h2>{book ? <Link to={'/product/' + productId}>{title}</Link> : title}</h2>
                {book && <p>{book.author}</p>}
                <p>{book ? money(book.price) + ' за шт.' : 'Книга удалена из каталога'}</p>
                {book && !book.inStock && <p className="out-of-stock">Нет в наличии</p>}
              </div>
              <div className="cart-actions">
                <select aria-label={'Количество «' + title + '»'} value={quantity} disabled={!book}
                  onChange={async (event) => setError(await change(productId, Number(event.target.value)))}>
                  {Array.from({ length: MAX_QUANTITY }, (_, index) => index + 1).map((count) =>
                    <option key={count} value={count} disabled={!book?.inStock && count > quantity}>{count}</option>)}
                </select>
                <strong>{book ? money(lineTotal) : '—'}</strong>
                <button className="icon-button remove-button" type="button" aria-label={'Удалить «' + title + '»'}
                  onClick={async () => setError(await remove(productId))}><Trash2 size={18} aria-hidden="true" /></button>
              </div>
            </li>;
          })}
        </ul>
      </div>
      <OrderTotals totals={cart.totals}>
        {cart.canCheckout
          ? <Link className="button wide" to="/checkout">Оформить заказ<ArrowRight size={18} aria-hidden="true" /></Link>
          : <p className="error-notice">Уберите недоступные книги, чтобы оформить заказ.</p>}
      </OrderTotals>
    </div>}
  </div>;
}
