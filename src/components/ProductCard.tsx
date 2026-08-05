import { Check, Plus } from 'lucide-react';
import type { Product } from '@/models/catalog';
import { formatPrice } from '@/utils/format';
import { productImageUrl } from '@/services/catalog';
import { useCart } from '@/context/CartContext';
import { SmartImage } from './SmartImage';
import { QuantitySelector } from './QuantitySelector';

interface ProductCardProps {
  product: Product;
  onOpen: () => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const { quantityOf, add, increment, decrement } = useCart();
  const qty = quantityOf(product.product_id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-md3-lg bg-white shadow-e1 transition hover:shadow-e2">
      <button onClick={onOpen} className="relative block text-left">
        <SmartImage
          src={productImageUrl(product.business_id, product.category_id, product.product_id)}
          alt={product.name}
          aspect="aspect-square"
          imgClassName="group-hover:scale-105"
        />
        {product.promotion && (
          <span className="absolute left-2 top-2 rounded-full bg-secondary-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-e1">
            Promo
          </span>
        )}
        {!product.available && (
          <span className="absolute left-2 top-2 rounded-full bg-surface-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Agotado
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-3">
        <button onClick={onOpen} className="text-left">
          <h3 className="line-clamp-1 text-sm font-bold text-surface-900">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-surface-500">
            {product.description}
          </p>
        </button>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-base font-extrabold text-primary-700">
            {formatPrice(product.price)}
          </span>

          {qty === 0 ? (
            <button
              onClick={() => add(product)}
              disabled={!product.available}
              className="inline-flex items-center gap-1 rounded-full bg-primary-600 px-3 py-2 text-xs font-bold text-white shadow-e1 transition hover:bg-primary-700 active:scale-95 disabled:bg-surface-300"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              Agregar
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-accent-500" strokeWidth={2.5} />
              <QuantitySelector
                quantity={qty}
                onIncrement={() => increment(product.product_id)}
                onDecrement={() => decrement(product.product_id)}
                size="sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
