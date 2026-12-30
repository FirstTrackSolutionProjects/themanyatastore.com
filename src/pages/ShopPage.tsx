import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Category, Product } from '../types';

interface Props {
  categories: Category[];
  products: Product[];
  onAddToCart: (p: Product) => void;
  loading: boolean;
}

// Fruits are removed from category filtering
const REMOVED_CATEGORIES = ['fruit', 'fruits', 'fresh fruit', 'fresh fruits'];

export default function ShopPage({ categories, products, onAddToCart, loading }: Props) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const activeCategory = params.get('category') ?? 'all';

  const filteredCategories = useMemo(
    () => categories.filter((c) => !REMOVED_CATEGORIES.includes(c.name.toLowerCase().trim())),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = (params.get('q') ?? '').toLowerCase().trim();
    return products.filter((p) => {
      const catName = (p.category?.name ?? '').toLowerCase();
      if (REMOVED_CATEGORIES.some((r) => catName.includes(r))) return false;
      if (activeCategory !== 'all' && String(p.categoryId) !== activeCategory) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, activeCategory, params]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Marketplace</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          {activeCategory === 'all' ? 'All Products' : filteredCategories.find((c) => String(c.id) === activeCategory)?.name ?? 'Products'}
        </h1>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateParam('q', query)}
            placeholder="Search products…"
            className="input pl-11"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select
            value={activeCategory}
            onChange={(e) => updateParam('category', e.target.value)}
            className="input w-full sm:w-56"
          >
            <option value="all">All categories</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card h-72 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="card grid place-items-center p-16 text-center">
          <p className="text-base font-semibold text-slate-700">No products found</p>
          <p className="mt-1 text-sm text-slate-500">Try a different category or search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((p) => (
            <div key={p.id} className="group card overflow-hidden p-4 transition hover:-translate-y-1 hover:shadow-lift">
              <Link to={`/product/${p.id}`}>
                <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-slate-50">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-full w-full object-contain p-3 transition group-hover:scale-105" />
                  ) : (
                    <span className="text-xs text-slate-400">No image</span>
                  )}
                </div>
              </Link>
              <div className="mt-3">
                <p className="text-xs text-slate-400">{p.category?.name ?? 'Essentials'}</p>
                <Link to={`/product/${p.id}`} className="mt-0.5 line-clamp-2 block text-sm font-semibold text-slate-800 hover:text-brand-700">
                  {p.name}
                </Link>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-base font-bold text-brand-700">₹{p.price}</span>
                  <button
                    onClick={() => onAddToCart(p)}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-slate-900 text-white transition hover:bg-brand-600 active:scale-95"
                    aria-label="Add to cart"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}