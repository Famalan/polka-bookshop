import data from '../data/books.json';
import type { Book } from '../domain/types';

export const books: readonly Book[] = Object.freeze(data.map((book) => Object.freeze(book)));
export const booksById: ReadonlyMap<string, Book> = new Map(books.map((book) => [book.id, book]));
export const genres = [...new Set(books.map((book) => book.genre))].sort((a, b) => a.localeCompare(b, 'ru'));
