import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { ArrowRight } from 'lucide-react';
import { EMPTY_CUSTOMER_FORM, validateCustomer, type CustomerForm } from '../domain/customer';
import type { Customer } from '../domain/types';

type FieldName = 'name' | 'email' | 'phone' | 'city' | 'address';

function Field({ name, label, error, ...input }: InputHTMLAttributes<HTMLInputElement> & {
  name: FieldName; label: string; error: string | undefined;
}) {
  const id = 'customer-' + name;
  return <div className="form-field">
    <label htmlFor={id}>{label}</label>
    <input {...input} id={id} name={name} required
      aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined} />
    {error && <span id={id + '-error'} className="field-error">{error}</span>}
  </div>;
}

export function CheckoutForm({ disabled, placeOrder, orderError }: {
  disabled: boolean; placeOrder: (customer: Customer) => void; orderError: string | null;
}) {
  const [form, setForm] = useState<CustomerForm>(EMPTY_CUSTOMER_FORM);
  const [attempted, setAttempted] = useState(false);
  const validation = validateCustomer(form);
  const errors = attempted && !validation.ok ? validation.errors : {};

  function update<K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    setAttempted(true);
    if (!validation.ok) {
      const firstInvalid = event.currentTarget.elements.namedItem(Object.keys(validation.errors)[0]);
      if (firstInvalid instanceof HTMLElement) requestAnimationFrame(() => firstInvalid.focus());
      return;
    }
    placeOrder(validation.customer);
  }

  return <form className="checkout-form" onSubmit={submit} noValidate>
    <section className="form-panel" aria-labelledby="contact-heading">
      <h2 id="contact-heading">Контакты</h2>
      <Field name="name" label="Имя" autoComplete="name" value={form.name} error={errors.name}
        onChange={(event) => update('name', event.target.value)} />
      <Field name="email" label="Email" type="email" autoComplete="email" placeholder="name@example.ru"
        value={form.email} error={errors.email} onChange={(event) => update('email', event.target.value)} />
      <Field name="phone" label="Телефон" type="tel" autoComplete="tel" placeholder="+7 (999) 123-45-67"
        value={form.phone} error={errors.phone} onChange={(event) => update('phone', event.target.value)} />
    </section>
    <section className="form-panel">
      <fieldset className="fulfillment">
        <legend>Способ получения</legend>
        <div className="radio-options">
          <label className="check-label"><input type="radio" name="method" value="pickup"
            checked={form.method === 'pickup'} onChange={() => update('method', 'pickup')} />Самовывоз</label>
          <label className="check-label"><input type="radio" name="method" value="delivery"
            checked={form.method === 'delivery'} onChange={() => update('method', 'delivery')} />Доставка</label>
        </div>
      </fieldset>
      {form.method === 'delivery' && <>
        <Field name="city" label="Город" autoComplete="address-level2" value={form.city} error={errors.city}
          onChange={(event) => update('city', event.target.value)} />
        <Field name="address" label="Адрес" autoComplete="street-address" value={form.address} error={errors.address}
          onChange={(event) => update('address', event.target.value)} />
      </>}
      <div className="form-field">
        <label htmlFor="customer-comment">Комментарий <span className="muted">(необязательно)</span></label>
        <textarea id="customer-comment" name="comment" rows={3} value={form.comment}
          aria-invalid={Boolean(errors.comment)} aria-describedby={errors.comment ? 'comment-help comment-error' : 'comment-help'}
          onChange={(event) => update('comment', event.target.value)} />
        <span id="comment-help" className="muted">{form.comment.length} / 300</span>
        {errors.comment && <span id="comment-error" className="field-error">{errors.comment}</span>}
      </div>
    </section>
    <div role="alert" className="error-notice">
      {orderError ?? (Object.keys(errors).length > 0 ? 'Проверьте выделенные поля.' : null)}
    </div>
    <button className="button" type="submit" disabled={disabled}>Подтвердить заказ<ArrowRight size={18} aria-hidden="true" /></button>
  </form>;
}
