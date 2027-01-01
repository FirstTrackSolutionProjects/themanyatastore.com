import { API_BASE_URL, API_ORIGIN, resolveAssetUrl } from './config';
import { filterStoreCategories, filterStoreProducts } from './data/catalog';
import type { Category, Product, SiteSettings } from './types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Manyatamart',
  announcementText: 'Free delivery on orders above ₹499',
  heroBadge: 'Free delivery over ₹499',
  heroTitle: 'Groceries & essentials,',
  heroHighlight: 'delivered fast.',
  heroSubtitle: 'Shop vegetables, dairy, snacks, bakery, personal care and everyday staples from Manyatamart, all at fair prices.',
  freeDeliveryThreshold: 499,
  deliveryFee: 40,
  supportEmail: '',
  supportPhone: '',
  hideNonGroceryCategories: false,
  maintenanceMode: false,
};

function normalizeCategory(category: Category): Category {
  return { ...category, imageUrl: resolveAssetUrl(category.imageUrl) };
}

function normalizeProduct(product: Product): Product {
  return {
    ...product,
    imageUrl: resolveAssetUrl(product.imageUrl),
    category: product.category ? normalizeCategory(product.category) : product.category ?? null,
  };
}

export function getAuthToken(): string | null {
  return localStorage.getItem('token');
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_ORIGIN}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error('Could not reach the Manyatamart server. Make sure the backend is running.');
  }

  const body = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
  if (!response.ok) {
    throw new Error(body.error || body.message || `Request failed (${response.status})`);
  }
  return body as T;
}

export async function fetchProducts(): Promise<Product[]> {
  const data = await apiFetch<Product[]>('/api/products');
  if (!Array.isArray(data)) throw new Error('Unexpected products response');
  return filterStoreProducts(data.map(normalizeProduct));
}

export async function fetchCategories(): Promise<Category[]> {
  const data = await apiFetch<Category[]>('/categories');
  if (!Array.isArray(data)) throw new Error('Unexpected categories response');
  return filterStoreCategories(data.map(normalizeCategory));
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const data = await apiFetch<Partial<SiteSettings>>('/api/settings');
    return { ...DEFAULT_SITE_SETTINGS, ...data };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function submitContactMessage(payload: { name: string; email: string; message: string }) {
  return apiFetch<{ message: string; id: number }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchProductReviews(productId: number) {
  return apiFetch<Array<{ id: string; author: string; rating: number; comment: string; date: string }>>(
    `/api/products/${productId}/reviews`
  );
}

export async function submitProductReview(
  productId: number,
  payload: { author: string; rating: number; comment: string }
) {
  return apiFetch<{ id: string; author: string; rating: number; comment: string; date: string }>(
    `/api/products/${productId}/reviews`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function checkServiceZone(pincode: string) {
  return apiFetch<{
    serviceable: boolean;
    pincode: string;
    areaName?: string;
    city?: string;
    etaMinutes?: number;
    message: string;
  }>(`/api/zones/check?pincode=${encodeURIComponent(pincode)}`);
}

export async function fetchActiveCoupons() {
  return apiFetch<Array<{
    id: number;
    code: string;
    description?: string | null;
    discountType: 'percent' | 'flat';
    discountValue: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
  }>>('/api/coupons/active');
}

export async function validateCouponCode(code: string, subtotal: number) {
  return apiFetch<{ code: string; description?: string | null; discountAmount: number }>(
    '/api/coupons/validate',
    { method: 'POST', body: JSON.stringify({ code, subtotal }) }
  );
}
