import type { Book } from '../domain/types';

export function BookCover({ book }: { book: Book }) {
  return <div className="cover-stage" data-cover={book.cover} aria-hidden="true">
    <div className="book-jacket">
      <div className="jacket-author">{book.author}</div>
      <div className="jacket-title">{book.title}</div>
      <img className="jacket-art" src={book.cover} alt="" />
    </div>
  </div>;
}
