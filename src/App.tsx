import { useMemo } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';
import { CartProvider } from '@/context/CartContext';
import { useNavigation } from '@/hooks/useNavigation';
import { ErrorView } from '@/components/ErrorView';
import { HomePage } from '@/pages/HomePage';
import { CategoryPage } from '@/pages/CategoryPage';
import { ProductPage } from '@/pages/ProductPage';
import { CartPage } from '@/pages/CartPage';
import { FloatingCartButton } from '@/components/FloatingCartButton';

function AppShell() {
  const { catalog, errors, warnings, loading, reload } = useCatalog();
  const nav = useNavigation();

  const store = useMemo(() => catalog?.stores[0] ?? null, [catalog]);

  // Pantalla de error si faltan CSV o falla la carga.
  if (!loading && errors.length > 0) {
    return <ErrorView messages={errors} onRetry={reload} />;
  }

  // Pantalla de carga inicial.
  if (loading || !catalog) {
    return (
      <div className="min-h-[100dvh] space-y-6 px-4 py-8 sm:px-8">
        <div className="skeleton h-[420px] w-full rounded-md3-xl" />
        <div className="space-y-3">
          <div className="skeleton h-6 w-40 rounded-full" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[4/3] rounded-md3-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (nav.screen.type) {
      case 'home':
        return (
          <HomePage
            onOpenCategory={(storeId, categoryId) =>
              nav.navigate({ type: 'category', storeId, categoryId })
            }
            onOpenProduct={(product) =>
              nav.navigate({
                type: 'product',
                storeId: product.business_id,
                productId: product.product_id,
              })
            }
            onOpenLocation={() => {
              if (store?.google_maps) window.open(store.google_maps, '_blank', 'noopener');
            }}
          />
        );

      case 'category':
        return (
          <CategoryPage
            storeId={nav.screen.storeId}
            categoryId={nav.screen.categoryId}
            onBack={nav.back}
            onOpenProduct={(product) =>
              nav.navigate({
                type: 'product',
                storeId: product.business_id,
                productId: product.product_id,
              })
            }
          />
        );

      case 'product':
        return (
          <ProductPage
            storeId={nav.screen.storeId}
            productId={nav.screen.productId}
            onBack={nav.back}
            onOpenProduct={(product) =>
              nav.navigate({
                type: 'product',
                storeId: product.business_id,
                productId: product.product_id,
              })
            }
          />
        );

      case 'cart':
        return <CartPage onBack={nav.back} />;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-surface-50">
      {/* Avisos no bloqueantes de recursos faltantes */}
      {warnings.length > 0 && (
        <div className="border-b border-warning-200 bg-warning-50 px-4 py-2 text-center text-xs text-warning-700">
          {warnings[0]}
        </div>
      )}

      {renderScreen()}

      <FloatingCartButton
        onClick={() => nav.navigate({ type: 'cart' })}
      />

      {/* Espacio extra al final para que el botón flotante no tape contenido */}
      <div className="h-24" />
    </div>
  );
}

export default function App() {
  return (
    <CatalogProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </CatalogProvider>
  );
}
