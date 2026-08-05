import { useMemo } from 'react';
import { Check, Plus } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import { useCart } from '@/context/CartContext';
import { findProduct, productImageUrl, relatedProducts } from '@/services/catalog';
import { formatPrice } from '@/utils/format';
import { BackButton } from '@/components/BackButton';
import { QuantitySelector } from '@/components/QuantitySelector';
import { RelatedProducts } from '@/components/RelatedProducts';
import { SmartImage } from '@/components/SmartImage';
import { SkeletonGrid } from '@/components/Skeletons';
import type { Product } from '@/models/catalog';

interface ProductPageProps {
  storeId: string;
  productId: string;
  onBack: () => void;
  onOpenProduct: (product: Product) => void;
}

export function ProductPage({ storeId, productId, onBack, onOpenProduct }: ProductPageProps) {
  const { catalog, loading } = useCatalog();
  const { quantityOf, add, increment, decrement } = useCart();

  const product = useMemo(
    () => (catalog ? findProduct(catalog, storeId, productId) : undefined),
    [catalog, storeId, productId]
  );

  const related = useMemo(
    () => (catalog && product ? relatedProducts(catalog, product, 4) : []),
    [catalog, product]
  );

  if (loading || !catalog) {
    return (
      <div className="px-4 py-6 sm:px-8">
        <div className="skeleton mb-4 aspect-square w-full rounded-md3-lg" />
        <div className="skeleton mb-2 h-6 w-3/4 rounded-full" />
        <div className="skeleton h-4 w-1/2 rounded-full" />
        <div className="mt-6">
          <SkeletonGrid count={4} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-surface-600">El producto no existe.</p>
        <div className="mt-4 flex justify-center">
          <BackButton onClick={onBack} />
        </div>
      </div>
    );
  }

  const qty = quantityOf(product.product_id);

  return (
    <div className="animate-fadeIn">
      <div className="relative">
        <SmartImage
          src={productImageUrl(product.business_id, product.category_id, product.product_id)}
          alt={product.name}
          aspect="aspect-[4/3] sm:aspect-[16/9]"
          eager
          className="w-full bg-surface-100"
        />
        <div className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))]">
          <BackButton onClick={onBack} />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-8">
        <div className="rounded-md3-lg bg-white p-5 shadow-e1 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold text-surface-900 sm:text-3xl">
                {product.name}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-surface-600">
                {product.description}
              </p>
            </div>
            <span className="shrink-0 text-2xl font-extrabold text-primary-700">
              {formatPrice(product.price)}
            </span>
          </div>

          {product.notes && (
            <p className="mt-3 rounded-md3-sm bg-surface-100 px-3 py-2 text-xs text-surface-500">
              {product.notes}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-surface-100 pt-5">
            <span className="text-sm font-semibold text-surface-700">Cantidad</span>
            {qty === 0 ? (
              <button
                onClick={() => add(product)}
                disabled={!product.available}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-white shadow-e1 transition hover:bg-primary-700 active:scale-95 disabled:bg-surface-300"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Agregar al carrito
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <Check className="h-5 w-5 text-accent-500" strokeWidth={2.5} />
                <QuantitySelector
                  quantity={qty}
                  onIncrement={() => increment(product.product_id)}
                  onDecrement={() => decrement(product.product_id)}
                />
              </div>
            )}
          </div>
        </div>

        <RelatedProducts products={related} onOpen={onOpenProduct} />

        <div className="mt-8 flex justify-center">
          <BackButton onClick={onBack} label="Regresar a la categoría" />
        </div>
      </div>
    </div>
  );
}
