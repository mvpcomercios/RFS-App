import { useMemo } from 'react';
import { useCatalog } from '@/context/CatalogContext';
import { categoryImageUrl, productsForCategory } from '@/services/catalog';
import { BackButton } from '@/components/BackButton';
import { ProductGrid } from '@/components/ProductGrid';
import { SmartImage } from '@/components/SmartImage';
import { SkeletonGrid } from '@/components/Skeletons';
import type { Product } from '@/models/catalog';

interface CategoryPageProps {
  storeId: string;
  categoryId: string;
  onBack: () => void;
  onOpenProduct: (product: Product) => void;
}

export function CategoryPage({ storeId, categoryId, onBack, onOpenProduct }: CategoryPageProps) {
  const { catalog, loading } = useCatalog();

  const category = useMemo(
    () =>
      catalog?.categories.find(
        (c) => c.business_id === storeId && c.category_id === categoryId
      ),
    [catalog, storeId, categoryId]
  );

  const products = useMemo(
    () => (catalog ? productsForCategory(catalog, storeId, categoryId) : []),
    [catalog, storeId, categoryId]
  );

  if (loading || !catalog) {
    return (
      <div className="px-4 py-6 sm:px-8">
        <div className="skeleton mb-4 h-52 w-full rounded-md3-lg sm:h-64" />
        <SkeletonGrid count={6} />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-surface-600">La categoría no existe o no pertenece a este negocio.</p>
        <div className="mt-4 flex justify-center">
          <BackButton onClick={onBack} />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="relative h-52 w-full overflow-hidden bg-surface-900 sm:h-64">
        <SmartImage
          src={categoryImageUrl(category.business_id, category.category_id)}
          alt={category.name}
          aspect="aspect-auto"
          eager
          className="absolute inset-0 h-full w-full"
          imgClassName=""
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/40 to-transparent" />
        <div className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))]">
          <BackButton onClick={onBack} />
        </div>
        <div className="absolute bottom-0 left-0 p-5 sm:p-8">
          <h1 className="text-2xl font-extrabold text-white drop-shadow-lg sm:text-3xl">
            {category.name}
          </h1>
          <p className="mt-1 text-sm text-white/85">
            {products.length} {products.length === 1 ? 'producto' : 'productos'}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
        {products.length > 0 ? (
          <ProductGrid products={products} onOpen={onOpenProduct} />
        ) : (
          <p className="rounded-md3-lg bg-white p-6 text-center text-sm text-surface-500 shadow-e1">
            Esta categoría aún no tiene productos.
          </p>
        )}
      </div>
    </div>
  );
}
