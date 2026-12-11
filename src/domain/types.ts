export type Book = Readonly<{
  id: string;
  title: string;
  author: string;
  genres: readonly string[];
  cover: string;
  price: number;
  oldPrice: number | null;
  rating: number;
  year: number;
  pages: number;
  inStock: boolean;
  description: string;
}>;

export type CartLine = Readonly<{ productId: string; quantity: number }>;
export type PersistedCart = CartLine[];

export type Fulfillment =
  | { method: 'pickup' }
  | { method: 'delivery'; city: string; address: string };

export type Customer = Readonly<{
  name: string;
  email: string;
  phone: string;
  comment: string;
  fulfillment: Fulfillment;
}>;

export type OrderLine = Readonly<{
  productId: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}>;

export type Totals = Readonly<{
  quantity: number;
  subtotal: number;
  discount: number;
  total: number;
}>;

export type Order = Readonly<{
  id: string;
  createdAt: string;
  lines: readonly OrderLine[];
  customer: Customer;
  totals: Totals;
}>;
