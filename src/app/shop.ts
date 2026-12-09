import { createContext, useContext } from 'react';
import type { Customer, Order } from '../domain/types';
import type { summarizeCart } from '../domain/cart';

export type Shop = {
  cart: ReturnType<typeof summarizeCart>;
  orders: readonly Order[];
  add: (id: string, quantity: number) => Promise<string | null>;
  change: (id: string, quantity: number) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
  placeOrder: (customer: Customer) => Promise<{ id: string } | { error: string }>;
};

export const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error('Магазин недоступен');
  return shop;
}
