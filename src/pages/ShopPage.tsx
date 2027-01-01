import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/shared/ProductCard';
import { filterStoreCategories, getProductCategoryId } from '../data/catalog';
import type { CartItem, Category, Product } from '../types';

interface Props {
  categories: Category[];
  products: Product[];
  cartItems: CartItem[];
  wishlistIds: number[];
  onAddToCart: (p: Product) => void;
  onToggleWishlist: (productId: number) => void;
  loading: boolean;
}

export default function ShopPage({
  categories,
  products,
  cartItems,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  loading,
}: Props) {
  const [params, setParams] = useSearchParams();
  const searchText = params.get('q') ?? '';
  const activeCategory = params.get('category') ?? 'all';
  const [searchInput, setSearchInput] = useState(searchText);

  useEffect(() => {
    setSearchInput(searchText);
  }, [searchText]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const product of products) {
      const catId = getProductCategoryId(product);
      if (catId !== null) {
        counts.set(catId, (counts.get(catId) ?? 0) + 1);
      }
    }
    return counts;
  }, [products]);

  const dropdownCategories = useMemo(() => {
    const filtered = filterStoreCategories(categories);
    // Keep categories that actually have products so dropdown never leads to empty results
    const withProducts = filtered.filter((c) => (categoryCounts.get(c.id) ?? 0) > 0);
    return withProducts.sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, categoryCounts]);

  const cartQtyById = useMemo(
    () => new Map(cartItems.map((item) => [item.product.id, item.quantity])),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const q = searchText.toLowerCase().trim();
    return products.filter((product) => {
      const catId = getProductCategoryId(product);
      if (activeCategory !== 'all' && String(catId) !== activeCategory) return false;
      if (q) {
        const haystack = [
          product.name,
          product.description ?? '',
          product.brand ?? '',
          product.category?.name ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeCategory, searchText]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setParams(new URLSearchParams());
  };

  const title =
    activeCategory === 'all'
      ? 'All Products'
      : dropdownCategories.find((c) => String(c.id) === activeCategory)?.name ??
        categories.find((c) => String(c.id) === activeCategory)?.name ??
        'Products';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Manyatamart Store</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredProducts.length} of {products.length} product(s)
          </p>
        </div>

        {(activeCategory !== 'all' || searchText) && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" /> Clear Filters
          </button>
        )}
      </div>

      {/* Search + Category Dropdown */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('q', searchInput.trim());
          }}
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => {
              const value = e.target.value;
              setSearchInput(value);
              updateParam('q', value.trim());
            }}
            placeholder="Search products, brands, or categories…"
            className="input pl-11 pr-10"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                updateParam('q', '');
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
          <select
            aria-label="Filter by category"
            value={
              activeCategory === 'all' || dropdownCategories.some((c) => String(c.id) === activeCategory)
                ? activeCategory
                : 'all'
            }
            onChange={(e) => updateParam('category', e.target.value)}
            className="input w-full sm:w-64"
          >
            <option value="all">All categories ({products.length})</option>
            {dropdownCategories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name} ({categoryCounts.get(c.id) ?? 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => updateParam('category', 'all')}
          className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            activeCategory === 'all'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700'
          }`}
        >
          All ({products.length})
        </button>
        {dropdownCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => updateParam('category', String(c.id))}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === String(c.id)
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700'
            }`}
          >
            {c.name} ({categoryCounts.get(c.id) ?? 0})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card h-96 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="card grid place-items-center p-16 text-center">
          <p className="text-base font-semibold text-slate-700">No products found</p>
          <p className="mt-1 text-sm text-slate-500">Try a different category or search term.</p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-5">
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cartQuantity={cartQtyById.get(product.id) ?? 0}
              isWishlisted={wishlistIds.includes(product.id)}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
