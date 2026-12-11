import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addToCart, changeQuantity, createOrder, summarizeCart } from './cart';
import { discountPercent, selectBooks, type CatalogFilters } from './catalog';
import { EMPTY_CUSTOMER_FORM, validateCustomer } from './customer';
import type { Book } from './types';

const book: Book = {
  id: 'one', title: 'Ёлка', author: 'Анна Волкова', genres: ['Проза'], cover: '/covers/eye.webp',
  price: 800, oldPrice: 1000, rating: 4.5, pages: 120, year: 2000, inStock: true, description: 'Описание',
};
const unavailable: Book = { ...book, id: 'two', price: 700, title: 'Зима', inStock: false };
const inStock: Book = { ...book, id: 'three', price: 600, title: 'Весна', genres: ['Классика'], rating: 4.8, year: 2007 };
const catalog = new Map([book, unavailable, inStock].map((item) => [item.id, item]));
const cart = [{ productId: book.id, quantity: 2 }];
const form = { ...EMPTY_CUSTOMER_FORM, name: ' Анна ', email: 'anna@example.ru', phone: '8 (999) 123-45-67' };

const filters: CatalogFilters = {
  query: '', genres: [], inStock: false, minPrice: undefined, maxPrice: undefined, sort: 'title',
};

test('поиск по названию и автору учитывает регистр и ё', () => {
  assert.deepEqual(selectBooks([book, unavailable], { ...filters, query: ' елка ' }), [book]);
  assert.deepEqual(selectBooks([book], { ...filters, query: 'ВОЛКОВА' }), [book]);
});

test('жанры, цена и наличие применяются вместе, исходный массив не меняется', () => {
  const input = Object.freeze([book, unavailable, inStock]);
  const result = selectBooks(input, { ...filters, genres: ['Проза', 'Классика'],
    minPrice: 600, maxPrice: 800, inStock: true, sort: 'price-asc' });
  assert.deepEqual(result, [inStock, book]);
  assert.deepEqual(input, [book, unavailable, inStock]);
});

test('книга находится по второму жанру и не дублируется при двух совпадениях', () => {
  const novel = { ...book, genres: ['Проза', 'Классика'], oldPrice: null };
  assert.deepEqual(selectBooks([novel], { ...filters, genres: ['Классика'] }), [novel]);
  assert.deepEqual(selectBooks([novel], { ...filters, genres: ['Классика', 'Проза'] }), [novel]);
  assert.equal(discountPercent(novel), 0);
  assert.equal(summarizeCart(cart, new Map([[novel.id, novel]])).totals.discount, 0);
});

test('все варианты сортировки дают ожидаемый порядок', () => {
  const input = [book, unavailable, inStock];
  const sorted = (sort: CatalogFilters['sort']) => selectBooks(input, { ...filters, sort }).map(({ id }) => id);
  assert.deepEqual(sorted('title'), ['three', 'one', 'two']);
  assert.deepEqual(sorted('price-desc'), ['one', 'two', 'three']);
  assert.deepEqual(sorted('rating'), ['three', 'one', 'two']);
  assert.deepEqual(sorted('year'), ['three', 'one', 'two']);
});

test('корзина рассчитывает цену по каталогу и ограничивает количество', () => {
  assert.deepEqual(summarizeCart(cart, catalog).totals, { quantity: 2, subtotal: 2000, discount: 400, total: 1600 });
  assert.equal(discountPercent(book), 20);
  assert.equal(addToCart(cart, book, 9), null);
  assert.equal(addToCart(cart, unavailable, 1), null);
  assert.equal(changeQuantity(cart, book, 0), null);
  assert.deepEqual(addToCart(cart, book, 8), [{ productId: book.id, quantity: 10 }]);
});

test('устаревшая строка остаётся видимой и блокирует заказ', () => {
  const stale = [{ productId: unavailable.id, quantity: 2 }, { productId: 'removed', quantity: 1 }];
  assert.equal(summarizeCart(stale, catalog).lines.length, 2);
  assert.equal(summarizeCart(stale, catalog).canCheckout, false);
  assert.equal(changeQuantity(stale, unavailable, 3), null);
  assert.equal(changeQuantity(stale, unavailable, 1)?.[0].quantity, 1);
});

test('пустая форма даёт ошибки, доставка требует город и адрес', () => {
  const empty = validateCustomer(EMPTY_CUSTOMER_FORM);
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.deepEqual(Object.keys(empty.errors), ['name', 'email', 'phone']);
  const delivery = validateCustomer({ ...form, method: 'delivery', city: ' ', comment: 'x'.repeat(301) });
  assert.equal(delivery.ok, false);
  if (!delivery.ok) assert.deepEqual(Object.keys(delivery.errors), ['city', 'address', 'comment']);
  const valid = validateCustomer({ ...form, method: 'delivery', city: ' Москва ', address: ' Тверская, 1 ' });
  assert.ok(valid.ok);
  assert.deepEqual(valid.customer.fulfillment, { method: 'delivery', city: 'Москва', address: 'Тверская, 1' });
});

test('заказ сохраняет снимок покупателя и текущей цены', () => {
  const result = validateCustomer({ ...form, city: 'Москва', address: 'Тверская, 1' });
  assert.ok(result.ok);
  const date = '2026-12-07T10:00:00.000Z';
  const order = createOrder(cart, catalog, result.customer, 'order-1', date);
  assert.ok(order);
  assert.equal(createOrder([], catalog, result.customer, 'order-2', date), null);
  assert.equal(order.customer.phone, '+79991234567');
  assert.deepEqual(order.customer.fulfillment, { method: 'pickup' });
  assert.notEqual(order.customer, result.customer);
  assert.equal(order.createdAt, date);
  const nextCatalog = new Map([[book.id, { ...book, price: 900 }]]);
  assert.equal(summarizeCart(cart, nextCatalog).totals.total, 1800);
  assert.equal(order.lines[0].unitPrice, 800);
  assert.equal(order.totals.total, 1600);
});
