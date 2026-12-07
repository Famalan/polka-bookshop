import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCart, readOrders, saveOrderAndClearCart, STORAGE_KEYS, writeCart } from './persistence';
import type { Order } from '../domain/types';

function setup() {
  const entries = new Map<string, string>();
  return {
    entries,
    storage: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => { entries.set(key, value); },
      removeItem: (key: string) => { entries.delete(key); },
    },
  };
}

const cart = [{ productId: 'one', quantity: 2 }];
const order: Order = { id: 'TEST', createdAt: '2026-12-07T10:00:00.000Z',
  customer: { name: 'Анна', email: 'anna@example.ru', phone: '+79991234567', comment: '', fulfillment: { method: 'pickup' } },
  lines: [{ productId: 'one', title: 'Книга', author: 'Анна Волкова', unitPrice: 800, quantity: 2 }],
  totals: { quantity: 2, subtotal: 2000, discount: 400, total: 1600 },
};

test('некорректный JSON или форма данных дают пустое состояние', () => {
  const { storage } = setup();
  storage.setItem(STORAGE_KEYS.cart, '[broken');
  storage.setItem(STORAGE_KEYS.orders, '[{"id": "test"}]');
  assert.deepEqual(readCart(storage), []);
  assert.deepEqual(readOrders(storage), []);
  storage.setItem(STORAGE_KEYS.cart, '[{"productId":"one","quantity":20}]');
  assert.deepEqual(readCart(storage), []);
});

test('в корзине сохраняются только идентификатор и количество', () => {
  const { storage } = setup();
  const extendedCart = [{ ...cart[0], price: 99 }];
  assert.equal(writeCart(storage, extendedCart), true);
  assert.deepEqual(readCart(storage), cart);
  assert.equal(storage.getItem(STORAGE_KEYS.cart), JSON.stringify(cart));
});

test('успешная запись добавляет заказ в историю и очищает корзину', () => {
  const { storage } = setup();
  writeCart(storage, cart);
  assert.equal(saveOrderAndClearCart(storage, [order]), true);
  assert.deepEqual(readCart(storage), []);
  writeCart(storage, cart);
  const two = { ...order, id: 'TEST-2' };
  assert.equal(saveOrderAndClearCart(storage, [two, ...readOrders(storage)]), true);
  assert.deepEqual(readOrders(storage), [two, order]);
});

test('ошибка записи заказа сохраняет корзину', () => {
  const { storage } = setup();
  writeCart(storage, cart);
  const fullStorage = { ...storage, setItem() { throw new Error('Хранилище заполнено'); } };
  assert.equal(saveOrderAndClearCart(fullStorage, [order]), false);
  assert.deepEqual(readCart(storage), cart);
  assert.deepEqual(readOrders(storage), []);
});

test('при ошибке очистки корзины история возвращается к прежней версии', () => {
  const { storage } = setup();
  storage.setItem(STORAGE_KEYS.orders, JSON.stringify([order]));
  writeCart(storage, cart);
  const lockedStorage = { ...storage, removeItem() { throw new Error('Нет доступа'); } };
  assert.equal(saveOrderAndClearCart(lockedStorage, [{ ...order, id: 'NEW' }, order]), false);
  assert.deepEqual(readCart(storage), cart);
  assert.deepEqual(readOrders(storage), [order]);
});
