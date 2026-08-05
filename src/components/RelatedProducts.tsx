import type { Product } from '@/models/catalog';
import { ProductCard } from './ProductCard';
import { SectionHeader } from './SectionHeader';

interface RelatedProductsProps {
  products: Product[];
  onOpen: (product: Product) => void;
}

export function RelatedProducts({ products, onOpen }: RelatedProductsProps) {
  if (products.length === 0) return null;

  return (
    <section className="mt-8">
      <SectionHeader title="También te puede gustar" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.product_id} product={p} onOpen={() => onOpen(p)} />
        ))}
      </div>
    </section>
  );
}
