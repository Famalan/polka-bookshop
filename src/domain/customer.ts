import type { Customer } from './types';

export type CustomerForm = {
  name: string;
  email: string;
  phone: string;
  method: 'pickup' | 'delivery';
  city: string;
  address: string;
  comment: string;
};

export type CustomerErrors = Partial<Record<Exclude<keyof CustomerForm, 'method'>, string>>;

export const EMPTY_CUSTOMER_FORM: CustomerForm = {
  name: '', email: '', phone: '', method: 'pickup', city: '', address: '', comment: '',
};

export function normalizePhone(value: string) {
  const compact = value.trim().replace(/[\s()-]/g, '');
  if (!/^(?:\+7|7|8)\d{10}$/.test(compact)) return null;
  return '+7' + compact.slice(-10);
}

export function validateCustomer(form: CustomerForm):
  { ok: true; customer: Customer } | { ok: false; errors: CustomerErrors } {
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = normalizePhone(form.phone);
  const city = form.city.trim();
  const address = form.address.trim();
  const comment = form.comment.trim();
  const errors: CustomerErrors = {};

  if (name.length < 2 || name.length > 60) errors.name = 'Введите имя от 2 до 60 символов.';
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) errors.email = 'Введите email, например name@example.ru.';
  if (!phone) errors.phone = 'Введите российский номер, например +7 (999) 123-45-67.';
  if (form.method === 'delivery') {
    if (!city) errors.city = 'Укажите город.';
    if (!address) errors.address = 'Укажите адрес.';
  }
  if (form.comment.length > 300) errors.comment = 'Комментарий должен быть не длиннее 300 символов.';
  if (!phone || Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    customer: {
      name, email, phone, comment,
      fulfillment: form.method === 'delivery' ? { method: 'delivery', city, address } : { method: 'pickup' },
    },
  };
}
