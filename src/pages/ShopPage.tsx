import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import ProductImage from '../components/shared/ProductImage';
import { filterStoreCategories } from '../data/catalog';
import type { Category, Product } from '../types';

interface Props {
  categories: Category[];
  products: Product[];
  onAddToCart: (p: Product) => void;
  loading: boolean;
}

export default function ShopPage({ categories, products, onAddToCart, loading }: Props) {
  const [params, setParams] = useSearchParams();
  const searchText = params.get('q') ?? '';
  const activeCategory = params.get('category') ?? 'all';

  const visibleCategories = useMemo(() => filterStoreCategories(categories), [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchText.toLowerCase().trim();
    return products.filter((product) => {
      if (activeCategory !== 'all' && String(product.categoryId) !== activeCategory) return false;
      if (q && !product.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, activeCategory, searchText]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  const title =
    activeCategory === 'all'
      ? 'All Products'
      : visibleCategories.find((c) => String(c.id) === activeCategory)?.name ?? 'Products';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Store</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h1>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            defaultValue={searchText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') updateParam('q', (e.target as HTMLInputElement).value.trim());
            }}
            placeholder="Search products… (press Enter)"
            className="input pl-11"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select value={activeCategory} onChange={(e) => updateParam('category', e.target.value)} className="input w-full sm:w-56">
            <option value="all">All categories</option>
            {visibleCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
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
            <div key={p.id} className="group card flex flex-col overflow-hidden p-4 transition hover:-translate-y-1 hover:shadow-lift">
              <Link to={`/product/${p.id}`} className="block">
                <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-slate-50">
                  <div className="h-full w-full transition group-hover:scale-105">
                    <ProductImage product={p} />
                  </div>
                </div>
              </Link>
              <div className="mt-3 flex flex-1 flex-col">
                <p className="text-xs text-slate-400">{p.unit ?? p.category?.name ?? 'Essentials'}</p>
                <Link to={`/product/${p.id}`} className="mt-0.5 line-clamp-2 text-sm font-semibold text-slate-800 hover:text-brand-700">
                  {p.name}
                </Link>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="text-base font-bold text-brand-700">₹{p.salePrice ?? p.price}</span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(p)}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-slate-900 text-white transition hover:bg-brand-600 active:scale-95"
                    aria-label={`Add ${p.name} to cart`}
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
