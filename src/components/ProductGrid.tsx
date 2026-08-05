import type { Product } from '@/models/catalog';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  onOpen: (product: Product) => void;
}

/** Grid responsive: 2 tarjetas por fila en móvil, más columnas en pantallas grandes. */
export function ProductGrid({ products, onOpen }: ProductGridProps) {
  if (products.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.product_id} product={p} onOpen={() => onOpen(p)} />
      ))}
    </div>
  );
}
