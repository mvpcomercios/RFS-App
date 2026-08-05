export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const DAY_ORDER: DayKey[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const DAY_LABELS: Record<DayKey, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

export interface Store {
  store_id: string;
  name: string;
  description: string;
  phone: string;
  whatsapp: string;
  google_maps: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  schedule: Record<DayKey, string>;
  payment_methods: string;
  active: boolean;
}

export interface Category {
  category_id: string;
  business_id: string;
  name: string;
  display_order: number;
  active: boolean;
}

export interface Product {
  product_id: string;
  business_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  notes: string;
  promotion: boolean;
  display_order: number;
  active: boolean;
  featured: boolean;
  available: boolean;
}

/** Item dentro del carrito. */
export interface CartItem {
  product_id: string;
  business_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
}

/** Catálogo completo en memoria, ya relacionado. */
export interface Catalog {
  stores: Store[];
  categories: Category[];
  products: Product[];
  /** Conjunto de nombres de archivo presentes en el repositorio. */
  assets: Set<string>;
}

export interface CatalogAssetReport {
  missingHeroVideo: string[];
  missingStoreImages: string[];
  missingCategoryImages: string[];
  missingProductImages: string[];
}

export interface CatalogLoadResult {
  catalog: Catalog | null;
  errors: string[];
  warnings: string[];
  assetReport: CatalogAssetReport | null;
}
