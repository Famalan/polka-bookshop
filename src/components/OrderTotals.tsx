import type { ReactNode } from 'react';
import type { Totals } from '../domain/types';
import { money } from './format';

export function OrderTotals({ totals, children }: { totals: Totals; children?: ReactNode }) {
  return <section className="summary-panel" aria-label="Итого">
    <h2>Итого</h2>
    <dl className="summary-list">
      <div><dt>Количество</dt><dd>{totals.quantity} шт.</dd></div>
      <div><dt>Без скидки</dt><dd>{money(totals.subtotal)}</dd></div>
      <div><dt>Скидка</dt><dd>{totals.discount > 0 ? '−' : ''}{money(totals.discount)}</dd></div>
      <div className="summary-total"><dt>К оплате</dt><dd>{money(totals.total)}</dd></div>
    </dl>
    {children}
  </section>;
}
