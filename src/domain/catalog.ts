import type { Book } from './types';

export type Sort = 'title' | 'price-asc' | 'price-desc' | 'rating' | 'year';

export const SORTS: Readonly<Record<Sort, string>> = {
  title: 'По названию',
  'price-asc': 'Сначала дешевле',
  'price-desc': 'Сначала дороже',
  rating: 'По рейтингу',
  year: 'По году издания',
};

export type CatalogFilters = {
  query: string;
  genres: string[];
  minPrice: number | undefined;
  maxPrice: number | undefined;
  inStock: boolean;
  sort: Sort;
};

const collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });
const comparisons: Record<Sort, (a: Book, b: Book) => number> = {
  title: (a, b) => collator.compare(a.title, b.title),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  year: (a, b) => b.year - a.year,
};

function normalize(text: string) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

export function selectBooks(books: readonly Book[], filters: CatalogFilters): Book[] {
  const query = normalize(filters.query.trim());
  return books.filter((book) =>
    (!query || normalize(book.title).includes(query) || normalize(book.author).includes(query)) &&
    (!filters.genres.length || book.genres.some((genre) => filters.genres.includes(genre))) &&
    (filters.minPrice === undefined || book.price >= filters.minPrice) &&
    (filters.maxPrice === undefined || book.price <= filters.maxPrice) &&
    (!filters.inStock || book.inStock)
  ).sort((a, b) => comparisons[filters.sort](a, b) || comparisons.title(a, b) ||
    collator.compare(a.id, b.id));
}

export function discountPercent({ oldPrice, price }: Book) {
  if (oldPrice === null || oldPrice <= price) return 0;
  return Math.round((oldPrice - price) / oldPrice * 100);
}
