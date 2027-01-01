import { API_BASE_URL, resolveAssetUrl } from './config';
import { LOCAL_CATEGORIES, LOCAL_PRODUCTS, filterStoreCategories, filterStoreProducts } from './data/catalog';
import type { Category, Product } from './types';

const fetchWithTimeout = (url: string) => fetch(url, { signal: AbortSignal.timeout(15000) });

const LOCAL_IMAGE_BY_NAME = new Map(LOCAL_CATEGORIES.map((category) => [category.name.toLowerCase(), category.imageUrl]));

// Backend returns relative upload paths (e.g. /uploads/x.jpg); make them absolute.
// If the backend category has no image, fall back to the built-in image for the same name.
function normalizeCategory(category: Category): Category {
  const imageUrl =
    resolveAssetUrl(category.imageUrl) || LOCAL_IMAGE_BY_NAME.get(category.name.toLowerCase()) || null;
  return { ...category, imageUrl };
}

function normalizeProduct(product: Product): Product {
  const fallback = LOCAL_PRODUCTS.find(
    (local) => local.id === product.id || local.name.toLowerCase() === product.name.toLowerCase()
  );
  return {
    ...fallback,
    ...product,
    categoryId: product.categoryId ?? product.category?.id ?? fallback?.categoryId ?? null,
    imageUrl: resolveAssetUrl(product.imageUrl) || fallback?.imageUrl || null,
    category: product.category ? normalizeCategory(product.category) : fallback?.category ?? null,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    const data = (await response.json()) as Product[];
    if (!Array.isArray(data)) throw new Error('Unexpected products response');
    return filterStoreProducts(data.map(normalizeProduct));
  } catch (error) {
    console.warn('Products API unavailable, showing built-in catalog.', error);
    return filterStoreProducts(LOCAL_PRODUCTS);
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/categories`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    const data = (await response.json()) as Category[];
    if (!Array.isArray(data)) throw new Error('Unexpected categories response');
    return filterStoreCategories(data.map(normalizeCategory));
  } catch (error) {
    console.warn('Categories API unavailable, showing built-in categories.', error);
    return filterStoreCategories(LOCAL_CATEGORIES);
  }
}
