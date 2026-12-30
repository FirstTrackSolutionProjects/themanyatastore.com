import { API_BASE_URL, API_ORIGIN } from './config';

export async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/products`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  } catch (error) {
    console.warn('Products API failed, using fallback data');
    return [
      { id: 1, name: 'Basmati Rice 5kg', price: 499, category: { id: 1, name: 'Groceries' } },
      { id: 2, name: 'Fresh Milk 1L', price: 65, category: { id: 2, name: 'Dairy' } },
      { id: 3, name: 'Chocolate Cookies', price: 120, category: { id: 3, name: 'Snacks' } },
      { id: 4, name: 'Green Tea 100g', price: 220, category: { id: 4, name: 'Beverages' } },
    ];
  }
}

export async function fetchCategories() {
  try {
    const res = await fetch(`${API_ORIGIN}/categories`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  } catch (error) {
    console.warn('Categories API failed, using fallback data');
    return [
      { id: 1, name: 'Groceries' },
      { id: 2, name: 'Dairy' },
      { id: 3, name: 'Snacks' },
      { id: 4, name: 'Beverages' },
      { id: 5, name: 'Bakery' },
      { id: 6, name: 'Household' },
    ];
  }
}