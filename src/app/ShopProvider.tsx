import { useEffect, useState, type PropsWithChildren } from 'react';
import { addToCart, changeQuantity, createOrder, summarizeCart } from '../domain/cart';
import type { CartLine, Customer, Order } from '../domain/types';
import { booksById } from '../storage/catalog';
import { getBrowserStorage, readCart, readOrders, saveOrderAndClearCart, STORAGE_KEYS, writeCart } from '../storage/persistence';
import { ShopContext } from './shop';

const SAVE_ERROR = 'Не удалось сохранить данные в браузере. Попробуйте ещё раз.';

function nextOrderId(orders: readonly Order[]) {
  const ids = new Set(orders.map((order) => order.id));
  const largest = orders.reduce((max, order) => {
    const number = /^\d+$/.test(order.id) ? Number(order.id) : 0;
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);
  let number = largest >= Number.MAX_SAFE_INTEGER ? 1 : largest + 1;
  while (ids.has(String(number).padStart(4, '0'))) number++;
  return String(number).padStart(4, '0');
}

export function ShopProvider({ children }: PropsWithChildren) {
  const [storage] = useState(getBrowserStorage);
  const [lines, setLines] = useState(() => readCart(storage));
  const [orders, setOrders] = useState(() => readOrders(storage));
  const cart = summarizeCart(lines, booksById);

  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.storageArea !== storage) return;
      if (event.key === STORAGE_KEYS.cart || event.key === null) setLines(readCart(storage));
      if (event.key === STORAGE_KEYS.orders || event.key === null) setOrders(readOrders(storage));
    }
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [storage]);

  function updateCart(next: CartLine[] | null) {
    if (!next) return 'Допустимое количество — от 1 до 10 экземпляров доступной книги.';
    if (!writeCart(storage, next)) return SAVE_ERROR;
    setLines(next);
    return null;
  }

  function add(id: string, quantity: number) {
    const book = booksById.get(id);
    return book?.inStock ? updateCart(addToCart(readCart(storage), book, quantity)) : 'Книги нет в наличии.';
  }

  function change(id: string, quantity: number) {
    const book = booksById.get(id);
    return book ? updateCart(changeQuantity(readCart(storage), book, quantity)) : 'Книга недоступна.';
  }

  function remove(id: string) {
    return updateCart(readCart(storage).filter((line) => line.productId !== id));
  }

  function placeOrder(customer: Customer) {
    const previousOrders = readOrders(storage);
    const order = createOrder(readCart(storage), booksById, customer, nextOrderId(previousOrders), new Date().toISOString());
    if (!order) return { error: 'Проверьте состав корзины перед оформлением.' };
    const next = [order, ...previousOrders];
    if (!saveOrderAndClearCart(storage, next)) return { error: SAVE_ERROR };
    setOrders(next);
    setLines([]);
    return { id: order.id };
  }

  return <ShopContext.Provider value={{ cart, orders, add, change, remove, placeOrder }}>{children}</ShopContext.Provider>;
}
