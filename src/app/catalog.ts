import { selectBooks } from '../domain/catalog';
import { books, booksById } from '../storage/catalog';
import { readCatalogQuery } from './catalog-query';

export const genres = ['Антиутопия', 'Детектив', 'Классика', 'Научпоп', 'Проза', 'Фантастика'];

export function getCatalog(params: URLSearchParams) {
  const filters = readCatalogQuery(params, genres);
  return { filters, genres, totalBooks: books.length, visible: selectBooks(books, filters) };
}

export function findBook(id: string | undefined) {
  return id === undefined ? undefined : booksById.get(id);
}
