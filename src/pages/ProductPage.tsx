import { useState } from 'react';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useShop } from '../app/shop';
import { BookPrice, Rating } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { MissingPage, useTitle } from '../components/Page';
import { MAX_QUANTITY } from '../domain/cart';
import type { Book } from '../domain/types';
import { booksById } from '../storage/catalog';

function Product({ book }: { book: Book }) {
  useTitle(book.title);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const { add, cart } = useShop();
  const alreadyInCart = cart.lines.find((line) => line.productId === book.id)?.quantity ?? 0;
  const remaining = MAX_QUANTITY - alreadyInCart;

  return <div className="wrap page">
    <Link className="back-link" to="/"><ArrowLeft size={17} aria-hidden="true" />Каталог</Link>
    <div className="product-layout">
      <BookCover book={book} />
      <div className="product-info">
        <div className="product-meta"><span className="inventory">{book.genre}</span><Rating book={book} /></div>
        <h1>{book.title}</h1>
        <p className="product-author">{book.author}</p>
        <BookPrice book={book} showPercent />
        <dl className="product-specs">
          <div><dt>Год</dt><dd>{book.year}</dd></div>
          <div><dt>Страниц</dt><dd>{book.pages}</dd></div>
          <div><dt>Наличие</dt><dd>{book.inStock ? 'В наличии' : 'Нет в наличии'}</dd></div>
        </dl>
        {book.inStock ? <>
          <div className="product-actions">
            <label>Количество
              <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
                {Array.from({ length: MAX_QUANTITY }, (_, index) => index + 1).map((count) =>
                  <option key={count} value={count} disabled={count > remaining}>{count}</option>)}
              </select>
            </label>
            <button className="button" type="button" disabled={quantity > remaining} onClick={async () => {
              const error = await add(book.id, quantity);
              setNotice({ text: error ?? 'Книга добавлена в корзину.', error: error !== null });
            }}><ShoppingBag size={18} aria-hidden="true" />В корзину</button>
          </div>
          {quantity > remaining && <p className="muted">В корзину можно положить до {MAX_QUANTITY} экземпляров.</p>}
          <div className={notice?.error ? 'notice error-notice' : 'notice'} role="status">
            {notice?.text} {notice && !notice.error && <Link to="/cart">Перейти в корзину</Link>}
          </div>
        </> : <p className="notice">Книга закончилась, поэтому её пока нельзя добавить в корзину.</p>}
        <section className="product-description"><h2>О книге</h2><p>{book.description}</p></section>
      </div>
    </div>
  </div>;
}

export function ProductPage() {
  const { id } = useParams();
  const book = id === undefined ? undefined : booksById.get(id);
  return book ? <Product key={book.id} book={book} />
    : <MissingPage title="Товар не найден" to="/" label="Перейти в каталог" />;
}
