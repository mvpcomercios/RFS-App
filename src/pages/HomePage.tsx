import { Sparkles, Clock, Star, ThumbsUp, Tag } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import {
  categoriesForStore,
  featuredProducts,
  promotionProducts,
  recentProducts,
  recommendedProducts,
} from '@/services/catalog';
import type { Product } from '@/models/catalog';
import { Hero } from '@/components/Hero';
import { CategoryCard } from '@/components/CategoryCard';
import { ProductGrid } from '@/components/ProductGrid';
import { SectionHeader } from '@/components/SectionHeader';
import {
  SkeletonCategoryRow,
  SkeletonGrid,
} from '@/components/Skeletons';

interface HomePageProps {
  onOpenCategory: (storeId: string, categoryId: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenLocation: () => void;
}

export function HomePage({
  onOpenCategory,
  onOpenProduct,
  onOpenLocation,
}: HomePageProps) {
  const { catalog, loading } = useCatalog();

  if (loading || !catalog) {
    return (
      <div className="space-y-8 px-4 py-6 sm:px-8">
        <div className="skeleton h-[340px] w-full rounded-md3-xl" />
        <div>
          <div className="skeleton mb-3 h-6 w-40 rounded-full" />
          <SkeletonCategoryRow />
        </div>
        <div>
          <div className="skeleton mb-3 h-6 w-48 rounded-full" />
          <SkeletonGrid count={4} />
        </div>
      </div>
    );
  }

  const store = catalog.stores[0];
  const storeId = store.store_id;
  const categories = categoriesForStore(catalog, storeId);
  const featured = featuredProducts(catalog, storeId);
  const recent = recentProducts(catalog, storeId, 8);
  const recommended = recommendedProducts(catalog, storeId, 8);
  const promotions = promotionProducts(catalog, storeId);

  return (
    <div className="animate-fadeIn">
      <Hero store={store} onOpenLocation={onOpenLocation} />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-6 sm:px-8 sm:py-8">
        {/* Categorías */}
        <section>
          <SectionHeader
            title="Categorías"
            subtitle="Explora nuestro menú por categoría"
            icon={<Sparkles className="h-5 w-5" />}
          />
          {categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {categories.map((cat) => (
                <CategoryCard
                  key={`${cat.business_id}-${cat.category_id}`}
                  category={cat}
                  onClick={() => onOpenCategory(cat.business_id, cat.category_id)}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-md3-lg bg-white p-6 text-center text-sm text-surface-500 shadow-e1">
              No hay categorías disponibles.
            </p>
          )}
        </section>

        {/* Productos destacados */}
        {featured.length > 0 && (
          <section>
            <SectionHeader
              title="Productos destacados"
              subtitle="Lo más pedido del negocio"
              icon={<Star className="h-5 w-5" />}
            />
            <ProductGrid products={featured} onOpen={onOpenProduct} />
          </section>
        )}

        {/* Productos recientes */}
        {recent.length > 0 && (
          <section>
            <SectionHeader
              title="Productos recientes"
              subtitle="Las novedades del menú"
              icon={<Clock className="h-5 w-5" />}
            />
            <ProductGrid products={recent} onOpen={onOpenProduct} />
          </section>
        )}

        {/* Productos recomendados */}
        {recommended.length > 0 && (
          <section>
            <SectionHeader
              title="Recomendados"
              subtitle="Selección del negocio para ti"
              icon={<ThumbsUp className="h-5 w-5" />}
            />
            <ProductGrid products={recommended} onOpen={onOpenProduct} />
          </section>
        )}

        {/* Promociones (solo si existen) */}
        {promotions.length > 0 && (
          <section>
            <SectionHeader
              title="Promociones"
              subtitle="Ofertas especiales por tiempo limitado"
              icon={<Tag className="h-5 w-5" />}
            />
            <ProductGrid products={promotions} onOpen={onOpenProduct} />
          </section>
        )}
      </div>
    </div>
  );
}
