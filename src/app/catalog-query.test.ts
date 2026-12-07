import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query';

const genres = ['Классика', 'Проза'];

test('фильтры и сортировка восстанавливаются из URL', () => {
  const params = new URLSearchParams({ q: 'Толстой', min: '0', max: '1290', available: '1', sort: 'rating' });
  params.append('genre', 'Классика');
  params.append('genre', 'Проза');
  const filters = readCatalogQuery(params, genres);
  assert.deepEqual(filters, {
    query: 'Толстой', genres, minPrice: 0, maxPrice: 1290, inStock: true, sort: 'rating',
  });
  assert.deepEqual(readCatalogQuery(writeCatalogQuery(filters), genres), filters);
});

test('неизвестные жанры и ошибочные параметры не ломают каталог', () => {
  const params = new URLSearchParams('min=-10&max=1.5&genre=unknown&sort=toString&available=yes');
  assert.equal(writeCatalogQuery(readCatalogQuery(params, genres)).size, 0);
});
