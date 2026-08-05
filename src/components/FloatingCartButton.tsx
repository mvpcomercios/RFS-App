import { ShoppingBag } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import { useCart } from '@/context/CartContext';

interface FloatingCartButtonProps {
  onClick: () => void;
}

/**
 * Botón flotante visible únicamente cuando hay al menos un producto
 * agregado al carrito.
 */
export function FloatingCartButton({ onClick }: FloatingCartButtonProps) {
  const { count, total } = useCart();
  if (count === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button
        onClick={onClick}
        className="pointer-events-auto mx-auto flex w-full max-w-md animate-slideUp items-center gap-3 rounded-full bg-primary-600 px-5 py-3.5 text-white shadow-e4 transition hover:bg-primary-700 active:scale-[0.98]"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
          <ShoppingBag className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-secondary-400 px-1 text-[11px] font-extrabold text-surface-900">
            {count}
          </span>
        </span>
        <span className="flex flex-1 flex-col items-start leading-tight">
          <span className="text-sm font-bold">Listo para pedir</span>
          <span className="text-xs text-white/80">
            {count} {count === 1 ? 'artículo' : 'artículos'}
          </span>
        </span>
        <span className="text-lg font-extrabold">{formatPrice(total)}</span>
      </button>
    </div>
  );
}
