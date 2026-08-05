import { parseCSV } from '@/utils/csvParser';
import { fetchRawText, fetchRepoTree, type RepoFile } from '@/services/github';
import {
  DAY_ORDER,
  type Catalog,
  type CatalogAssetReport,
  type CatalogLoadResult,
  type Category,
  type DayKey,
  type Product,
  type Store,
} from '@/models/catalog';

const REQUIRED_FILES = ['stores.csv', 'categories.csv', 'products.csv'] as const;

function toBool(value: string): boolean {
  return value.trim().toLowerCase() === 'true';
}

function parseStores(rows: Record<string, string>[]): Store[] {
  return rows.map((r) => {
    const schedule = {} as Record<DayKey, string>;
    for (const day of DAY_ORDER) {
      schedule[day] = (r[day] ?? '').trim();
    }
    return {
      store_id: r.store_id?.trim() ?? '',
      name: r.name?.trim() ?? '',
      description: r.description?.trim() ?? '',
      phone: r.phone?.trim() ?? '',
      whatsapp: r.whatsapp?.trim() ?? '',
      google_maps: r.google_maps?.trim() ?? '',
      facebook: r.facebook?.trim() ?? '',
      instagram: r.instagram?.trim() ?? '',
      tiktok: r.tiktok?.trim() ?? '',
      schedule,
      payment_methods: r.payment_methods?.trim() ?? '',
      active: toBool(r.active ?? 'true'),
    } satisfies Store;
  });
}

function parseCategories(rows: Record<string, string>[]): Category[] {
  return rows.map((r) => ({
    category_id: r.category_id?.trim() ?? '',
    business_id: r.business_id?.trim() ?? '',
    name: r.name?.trim() ?? '',
    display_order: parseInt(r.display_order ?? '0', 10) || 0,
    active: toBool(r.active ?? 'true'),
  }));
}

function parseProducts(rows: Record<string, string>[]): Product[] {
  return rows.map((r) => ({
    product_id: r.product_id?.trim() ?? '',
    business_id: r.business_id?.trim() ?? '',
    category_id: r.category_id?.trim() ?? '',
    name: r.name?.trim() ?? '',
    description: r.description?.trim() ?? '',
    price: parseFloat(r.price ?? '0') || 0,
    notes: r.notes?.trim() ?? '',
    promotion: toBool(r.promotion ?? 'false'),
    display_order: parseInt(r.display_order ?? '0', 10) || 0,
    active: toBool(r.active ?? 'true'),
    featured: toBool(r.featured ?? 'false'),
    available: toBool(r.available ?? 'true'),
  }));
}

/**
 * Valida que existan los tres CSV, que las relaciones entre tablas sean
 * coherentes y que estén presentes los recursos (imágenes/video hero).
 * Devuelve el catálogo en memoria listo para usar.
 */
export async function loadCatalog(): Promise<CatalogLoadResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Árbol del repositorio
  let tree: RepoFile[] = [];
  try {
    tree = await fetchRepoTree();
  } catch (e) {
    errors.push(e instanceof Error ? e.message : 'Error desconocido al leer el repositorio.');
    return { catalog: null, errors, warnings, assetReport: null };
  }

  const fileNames = new Set(
    tree.map((f) => f.path.split('/').pop() ?? f.path)
  );

  // 2. Existencia de los tres CSV
  for (const name of REQUIRED_FILES) {
    if (!fileNames.has(name)) {
      errors.push(`Falta el archivo "${name}" en el repositorio.`);
    }
  }
  if (errors.length > 0) {
    return { catalog: null, errors, warnings, assetReport: null };
  }

  // 3. Descarga y parseo
  let storesRaw = '';
  let categoriesRaw = '';
  let productsRaw = '';
  try {
    [storesRaw, categoriesRaw, productsRaw] = await Promise.all([
      fetchRawText('stores.csv'),
      fetchRawText('categories.csv'),
      fetchRawText('products.csv'),
    ]);
  } catch (e) {
    errors.push(e instanceof Error ? e.message : 'No se pudieron descargar los CSV.');
    return { catalog: null, errors, warnings, assetReport: null };
  }

  const stores = parseStores(parseCSV(storesRaw)).filter((s) => s.active);
  const categories = parseCategories(parseCSV(categoriesRaw)).filter((c) => c.active);
  const products = parseProducts(parseCSV(productsRaw)).filter((p) => p.active);

  if (stores.length === 0) warnings.push('No hay negocios activos en stores.csv.');
  if (categories.length === 0) warnings.push('No hay categorías activas en categories.csv.');
  if (products.length === 0) warnings.push('No hay productos activos en products.csv.');

  // 4. Validación de relaciones (por identificadores, nunca por id ni nombre)
  const storeIds = new Set(stores.map((s) => s.store_id));
  const categoryIds = new Set(categories.map((c) => `${c.business_id}/${c.category_id}`));

  const orphanCategories = categories.filter((c) => !storeIds.has(c.business_id));
  if (orphanCategories.length > 0) {
    warnings.push(
      `${orphanCategories.length} categoría(s) apuntan a un negocio inexistente y se omitieron.`
    );
  }
  const cleanCategories = categories.filter((c) => storeIds.has(c.business_id));

  const orphanProducts = products.filter(
    (p) => !storeIds.has(p.business_id) || !categoryIds.has(`${p.business_id}/${p.category_id}`)
  );
  if (orphanProducts.length > 0) {
    warnings.push(
      `${orphanProducts.length} producto(s) apuntan a un negocio o categoría inexistentes y se omitieron.`
    );
  }
  const cleanProducts = products.filter(
    (p) => storeIds.has(p.business_id) && categoryIds.has(`${p.business_id}/${p.category_id}`)
  );

  // 5. Reporte de recursos (imágenes y video hero)
  const assetReport = buildAssetReport(stores, cleanCategories, cleanProducts, fileNames);

  const catalog: Catalog = {
    stores,
    categories: cleanCategories,
    products: cleanProducts,
    assets: fileNames,
  };

  return { catalog, errors, warnings, assetReport };
}

/**
 * Verifica la existencia de imágenes y video hero usando ÚNICAMENTE los
 * identificadores (store_id, business_id, category_id, product_id).
 */
export function buildAssetReport(
  stores: Store[],
  categories: Category[],
  products: Product[],
  assets: Set<string>
): CatalogAssetReport {
  const missingHeroVideo: string[] = [];
  const missingStoreImages: string[] = [];
  const missingCategoryImages: string[] = [];
  const missingProductImages: string[] = [];

  if (!assets.has('hero_optimizado.mp4')) {
    missingHeroVideo.push('hero_optimizado.mp4');
  }

  for (const store of stores) {
    const img = `${store.store_id}.png`;
    if (!assets.has(img)) missingStoreImages.push(img);
  }
  for (const cat of categories) {
    const img = `${cat.business_id}_${cat.category_id}.png`;
    if (!assets.has(img)) missingCategoryImages.push(img);
  }
  for (const prod of products) {
    // El producto usa .jpg según la convención del framework.
    const img = `${prod.business_id}_${prod.category_id}_${prod.product_id}.jpg`;
    if (!assets.has(img)) missingProductImages.push(img);
  }

  return { missingHeroVideo, missingStoreImages, missingCategoryImages, missingProductImages };
}

// ── Constructores de rutas de recursos (solo identificadores) ───────────────

export function storeImageUrl(storeId: string): string {
  return `https://raw.githubusercontent.com/mvpcomercios/RFS/main/${storeId}.png`;
}
export function categoryImageUrl(businessId: string, categoryId: string): string {
  return `https://raw.githubusercontent.com/mvpcomercios/RFS/main/${businessId}_${categoryId}.png`;
}
export function productImageUrl(businessId: string, categoryId: string, productId: string): string {
  return `https://raw.githubusercontent.com/mvpcomercios/RFS/main/${businessId}_${categoryId}_${productId}.jpg`;
}
export function heroVideoUrl(): string {
  return 'https://raw.githubusercontent.com/mvpcomercios/RFS/main/hero_optimizado.mp4';
}

// ── Selectores derivados del catálogo en memoria ─────────────────────────────

export function categoriesForStore(
  catalog: Catalog,
  storeId: string
): Category[] {
  return catalog.categories
    .filter((c) => c.business_id === storeId)
    .sort((a, b) => a.display_order - b.display_order);
}

export function productsForCategory(
  catalog: Catalog,
  businessId: string,
  categoryId: string
): Product[] {
  return catalog.products
    .filter((p) => p.business_id === businessId && p.category_id === categoryId)
    .sort((a, b) => a.display_order - b.display_order);
}

export function productsForStore(catalog: Catalog, storeId: string): Product[] {
  return catalog.products
    .filter((p) => p.business_id === storeId)
    .sort((a, b) => a.display_order - b.display_order);
}

export function productCountForCategory(
  catalog: Catalog,
  businessId: string,
  categoryId: string
): number {
  return catalog.products.filter(
    (p) => p.business_id === businessId && p.category_id === categoryId
  ).length;
}

export function featuredProducts(catalog: Catalog, storeId: string): Product[] {
  return catalog.products
    .filter((p) => p.business_id === storeId && p.featured && p.available)
    .sort((a, b) => a.display_order - b.display_order);
}

export function recentProducts(catalog: Catalog, storeId: string, limit = 8): Product[] {
  // display_order como proxy de novedad: los de orden menor aparecen primero.
  return catalog.products
    .filter((p) => p.business_id === storeId && p.available)
    .sort((a, b) => a.display_order - b.display_order)
    .slice(0, limit);
}

export function recommendedProducts(catalog: Catalog, storeId: string, limit = 8): Product[] {
  // Recomendados: productos promoción primero, luego el resto disponible.
  return catalog.products
    .filter((p) => p.business_id === storeId && p.available)
    .sort((a, b) => {
      if (a.promotion !== b.promotion) return a.promotion ? -1 : 1;
      return a.display_order - b.display_order;
    })
    .slice(0, limit);
}

export function relatedProducts(
  catalog: Catalog,
  product: Product,
  limit = 4
): Product[] {
  return catalog.products
    .filter(
      (p) =>
        p.business_id === product.business_id &&
        p.category_id === product.category_id &&
        p.product_id !== product.product_id &&
        p.available
    )
    .sort((a, b) => a.display_order - b.display_order)
    .slice(0, limit);
}

export function promotionProducts(catalog: Catalog, storeId: string): Product[] {
  return catalog.products
    .filter((p) => p.business_id === storeId && p.promotion && p.available)
    .sort((a, b) => a.display_order - b.display_order);
}

export function findProduct(
  catalog: Catalog,
  businessId: string,
  productId: string
): Product | undefined {
  return catalog.products.find(
    (p) => p.business_id === businessId && p.product_id === productId
  );
}
