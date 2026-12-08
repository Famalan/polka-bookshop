import type { Book } from '../domain/types';

const coverById: Readonly<Record<string, string>> = {
  '1984': 'eye',
  fahrenheit: 'flame',
  sapiens: 'fossil',
  aviator: 'airplane',
  gatsby: 'alley',
  dune: 'dune',
};

const coverByGenre: Readonly<Record<string, string>> = {
  'Антиутопия': 'eye', 'Проза': 'airplane', 'Научпоп': 'fossil',
  'Фантастика': 'dune', 'Классика': 'flame', 'Детектив': 'alley',
};

export function BookCover({ book }: { book: Book }) {
  const cover = coverById[book.id] ?? coverByGenre[book.genre] ?? 'dune';
  return <div className={`cover-stage cover-${cover}`} aria-hidden="true">
    <div className="book-jacket">
      <div className="jacket-author">{book.author}</div>
      <div className="jacket-title">{book.title}</div>
      <div className="jacket-art" />
    </div>
  </div>;
}
