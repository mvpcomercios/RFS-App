import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantitySelector({
  quantity,
  onIncrement,
  onDecrement,
  size = 'md',
  className = '',
}: QuantitySelectorProps) {
  const btn = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const text = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-surface-200 bg-white p-1 shadow-e1 ${className}`}
    >
      <button
        onClick={onDecrement}
        aria-label="Disminuir cantidad"
        className={`flex ${btn} items-center justify-center rounded-full text-primary-600 transition hover:bg-primary-50 active:scale-90 disabled:opacity-40`}
        disabled={quantity <= 0}
      >
        <Minus className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <span className={`min-w-[1.5rem] text-center font-bold text-surface-900 ${text}`}>
        {quantity}
      </span>
      <button
        onClick={onIncrement}
        aria-label="Aumentar cantidad"
        className={`flex ${btn} items-center justify-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 active:scale-90`}
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
