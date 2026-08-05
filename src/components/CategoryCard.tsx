import { ChevronRight } from 'lucide-react';
import type { Category } from '@/models/catalog';
import { categoryImageUrl, productCountForCategory } from '@/services/catalog';
import { useCatalog } from '@/context/CatalogContext';
import { SmartImage } from './SmartImage';

interface CategoryCardProps {
  category: Category;
  onClick: () => void;
}

export function CategoryCard({ category, onClick }: CategoryCardProps) {
  const { catalog } = useCatalog();
  const count = catalog ? productCountForCategory(catalog, category.business_id, category.category_id) : 0;

  return (
    <button
      onClick={onClick}
      className="group flex w-full flex-col overflow-hidden rounded-md3-lg bg-white text-left shadow-e1 transition hover:shadow-e3 active:scale-[0.98]"
    >
      <div className="relative">
        <SmartImage
          src={categoryImageUrl(category.business_id, category.category_id)}
          alt={category.name}
          aspect="aspect-[4/3]"
          className="rounded-b-none"
          imgClassName="group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-surface-700 backdrop-blur">
          {count} {count === 1 ? 'producto' : 'productos'}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 p-3">
        <h3 className="line-clamp-1 text-sm font-bold text-surface-900">{category.name}</h3>
        <ChevronRight className="h-4 w-4 shrink-0 text-surface-400 transition group-hover:translate-x-0.5 group-hover:text-primary-600" />
      </div>
    </button>
  );
}
