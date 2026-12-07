import { isQuantity } from '../domain/cart';
import type { CartLine, Customer, Order, OrderLine, PersistedCart, Totals } from '../domain/types';

export const STORAGE_KEYS = { cart: 'polka.cart', orders: 'polka.orders' };

type ShopStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function getBrowserStorage(): ShopStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isCartLine(value: unknown): value is CartLine {
  return isRecord(value) && isText(value.productId) && isQuantity(value.quantity);
}

function isOrderLine(value: unknown): value is OrderLine {
  return isCartLine(value) && 'title' in value && isText(value.title) &&
    'author' in value && isText(value.author) && 'unitPrice' in value && isAmount(value.unitPrice);
}

function isCustomer(value: unknown): value is Customer {
  if (!isRecord(value) || !isText(value.name) || !isText(value.email) || !isText(value.phone) ||
    !/^\+7\d{10}$/.test(value.phone) || typeof value.comment !== 'string' || !isRecord(value.fulfillment)) return false;

  const fulfillment = value.fulfillment;
  return fulfillment.method === 'pickup' ||
    (fulfillment.method === 'delivery' && isText(fulfillment.city) && isText(fulfillment.address));
}

function isTotals(value: unknown): value is Totals {
  return isRecord(value) && isAmount(value.quantity) && isAmount(value.subtotal) &&
    isAmount(value.discount) && isAmount(value.total) && value.subtotal - value.discount === value.total;
}

function isOrder(value: unknown): value is Order {
  if (!isRecord(value) || !isText(value.id) || !isText(value.createdAt) ||
    !Number.isFinite(Date.parse(value.createdAt)) || !isCustomer(value.customer) || !isTotals(value.totals)) return false;

  const lines: unknown = value.lines;
  return Array.isArray(lines) && lines.length > 0 && lines.every(isOrderLine) &&
    lines.reduce((sum, line) => sum + line.quantity, 0) === value.totals.quantity &&
    lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0) === value.totals.total;
}

function readList<T>(storage: ShopStorage | null, key: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const raw = storage?.getItem(key);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) && data.every(isItem) ? data : [];
  } catch {
    return [];
  }
}

export function readCart(storage: ShopStorage | null): PersistedCart {
  const cart = readList(storage, STORAGE_KEYS.cart, isCartLine);
  if (new Set(cart.map(({ productId }) => productId)).size !== cart.length) return [];
  return cart.map(({ productId, quantity }) => ({ productId, quantity }));
}

export function readOrders(storage: ShopStorage | null) {
  return readList(storage, STORAGE_KEYS.orders, isOrder);
}

export function writeCart(storage: ShopStorage | null, cart: readonly CartLine[]) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart.map(({ productId, quantity }) => ({ productId, quantity }))));
    return true;
  } catch {
    return false;
  }
}

export function saveOrderAndClearCart(storage: ShopStorage | null, orders: readonly Order[]) {
  if (!storage) return false;
  try {
    const previous = storage.getItem(STORAGE_KEYS.orders);
    storage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    try {
      storage.removeItem(STORAGE_KEYS.cart);
    } catch {
      if (previous === null) storage.removeItem(STORAGE_KEYS.orders);
      else storage.setItem(STORAGE_KEYS.orders, previous);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
