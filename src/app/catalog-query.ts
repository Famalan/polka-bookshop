import { SORTS, type CatalogFilters, type Sort } from '../domain/catalog';

export function isSort(value: string | null): value is Sort {
  return value !== null && Object.hasOwn(SORTS, value);
}

function readPrice(value: string | null) {
  if (value === null || !/^\d+$/.test(value)) return undefined;
  const price = Number(value);
  return Number.isSafeInteger(price) ? price : undefined;
}

export function readCatalogQuery(params: URLSearchParams, genres: readonly string[]): CatalogFilters {
  const sort = params.get('sort');
  const selectedGenres = new Set(params.getAll('genre'));
  return {
    query: params.get('q') ?? '',
    genres: genres.filter((genre) => selectedGenres.has(genre)),
    minPrice: readPrice(params.get('min')),
    maxPrice: readPrice(params.get('max')),
    inStock: params.get('available') === '1',
    sort: isSort(sort) ? sort : 'title',
  };
}

export function writeCatalogQuery(filters: CatalogFilters) {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  filters.genres.forEach((genre) => params.append('genre', genre));
  if (filters.minPrice !== undefined) params.set('min', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('max', String(filters.maxPrice));
  if (filters.inStock) params.set('available', '1');
  if (filters.sort !== 'title') params.set('sort', filters.sort);
  return params;
}
