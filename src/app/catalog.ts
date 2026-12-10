import { selectBooks } from '../domain/catalog';
import { books, booksById } from '../storage/catalog';
import { readCatalogQuery } from './catalog-query';

const genres = [...new Set(books.map((book) => book.genre))].sort((a, b) => a.localeCompare(b, 'ru'));

export function getCatalog(params: URLSearchParams) {
  const filters = readCatalogQuery(params, genres);
  return { filters, genres, totalBooks: books.length, visible: selectBooks(books, filters) };
}

export function findBook(id: string | undefined) {
  return id === undefined ? undefined : booksById.get(id);
}
