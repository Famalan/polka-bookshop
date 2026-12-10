import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { MAX_QUANTITY, MIN_QUANTITY } from '../domain/cart';

type Props = {
  title: string;
  quantity: number;
  available: boolean;
  canReduce: boolean;
  adjust: (step: -1 | 1) => Promise<void>;
};

export function CartQuantity({ title, quantity, available, canReduce, adjust }: Props) {
  const [direction, setDirection] = useState<'increase' | 'decrease'>();

  function stepBy(step: -1 | 1) {
    setDirection(step === 1 ? 'increase' : 'decrease');
    void adjust(step);
  }

  return <div className="quantity-stepper" role="group" aria-label={'Количество «' + title + '»'}>
    <button className="quantity-button" type="button" aria-label={'Уменьшить количество «' + title + '»'}
      disabled={!canReduce || quantity <= MIN_QUANTITY} onClick={() => stepBy(-1)}>
      <Minus size={17} aria-hidden="true" />
    </button>
    <output className="quantity-value" aria-label="Экземпляров">
      <span key={quantity} data-direction={direction}>{quantity}</span>
    </output>
    <button className="quantity-button" type="button" aria-label={'Увеличить количество «' + title + '»'}
      disabled={!available || quantity >= MAX_QUANTITY} onClick={() => stepBy(1)}>
      <Plus size={17} aria-hidden="true" />
    </button>
  </div>;
}
