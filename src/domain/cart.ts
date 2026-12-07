import type { Book, CartLine, Customer, Order, Totals } from './types';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 10;

export function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) &&
    value >= MIN_QUANTITY && value <= MAX_QUANTITY;
}

export type ResolvedLine = CartLine & {
  book: Book | undefined;
  lineTotal: number;
};

export function summarizeCart(cart: readonly CartLine[], catalog: ReadonlyMap<string, Book>) {
  const lines: ResolvedLine[] = cart.map((line) => {
    const book = catalog.get(line.productId);
    return { ...line, book, lineTotal: (book?.price ?? 0) * line.quantity };
  });

  const totals: Totals = lines.reduce((sum, { quantity, lineTotal, book }) => {
    const subtotal = Math.max(book?.oldPrice ?? 0, book?.price ?? 0) * quantity;
    return {
      quantity: sum.quantity + quantity,
      subtotal: sum.subtotal + subtotal,
      discount: sum.discount + subtotal - lineTotal,
      total: sum.total + lineTotal,
    };
  }, { quantity: 0, subtotal: 0, discount: 0, total: 0 });

  return { lines, totals, canCheckout: lines.length > 0 && lines.every(({ book }) => book?.inStock) };
}

export function changeQuantity(cart: readonly CartLine[], book: Book, quantity: number) {
  const previous = cart.find((line) => line.productId === book.id)?.quantity ?? 0;
  if (!isQuantity(quantity) || (!book.inStock && quantity > previous)) return null;

  const line = { productId: book.id, quantity };
  return previous
    ? cart.map((item) => item.productId === book.id ? line : item)
    : [...cart, line];
}

export function addToCart(cart: readonly CartLine[], book: Book, quantity: number) {
  if (!isQuantity(quantity)) return null;
  const previous = cart.find((line) => line.productId === book.id)?.quantity ?? 0;
  return changeQuantity(cart, book, previous + quantity);
}

export function createOrder(
  cart: readonly CartLine[],
  catalog: ReadonlyMap<string, Book>,
  customer: Customer,
  id: string,
  createdAt: string,
): Order | null {
  const { lines, totals, canCheckout } = summarizeCart(cart, catalog);
  if (!canCheckout) return null;

  return {
    id,
    createdAt,
    lines: lines.flatMap(({ book, productId, quantity }) => book ? [{
      productId,
      title: book.title,
      author: book.author,
      unitPrice: book.price,
      quantity,
    }] : []),
    totals,
    customer: { ...customer, fulfillment: { ...customer.fulfillment } },
  };
}
