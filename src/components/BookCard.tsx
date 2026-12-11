import { Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { discountPercent } from '../domain/catalog';
import type { Book } from '../domain/types';
import { BookCover } from './BookCover';
import { formatRating, money } from './format';

export function BookPrice({ book, showPercent = false }: { book: Book; showPercent?: boolean }) {
  const discount = discountPercent(book);
  return <div className="book-price">
    <strong>{money(book.price)}</strong>
    {book.oldPrice !== null && book.oldPrice > book.price && <del>{money(book.oldPrice)}</del>}
    {showPercent && discount > 0 && <span className="discount-tag">−{discount}%</span>}
  </div>;
}

export function Rating({ book }: { book: Book }) {
  return <span className="rating"><Star size={15} fill="currentColor" aria-hidden="true" />
    <span className="sr-only">Рейтинг </span>{formatRating(book.rating)}</span>;
}

export function BookCard({ book, add }: { book: Book; add: (book: Book) => void }) {
  const path = '/product/' + book.id;
  const discount = discountPercent(book);
  return <article className="book-card">
    <Link to={path} className="book-cover-link" aria-label={`О книге «${book.title}»`}>
      <BookCover book={book} />
      {discount > 0 && <span className="discount-tag cover-tag">−{discount}%</span>}
    </Link>
    <div className="book-card-body">
      <div className="book-meta"><span>{book.genres.join(', ')}</span><Rating book={book} /></div>
      <h3><Link to={path}>{book.title}</Link></h3>
      <p className="book-author">{book.author}</p>
      <div className="book-card-action">
        <BookPrice book={book} />
        {book.inStock
          ? <button className="icon-button" type="button" onClick={() => add(book)}
            aria-label={`Добавить «${book.title}» в корзину`}><Plus size={21} aria-hidden="true" /></button>
          : <span className="out-of-stock">Нет в наличии</span>}
      </div>
    </div>
  </article>;
}
