import { useEffect, useState } from 'react';
import { ArrowRight, Truck, ShieldCheck, Headphones, Sparkles, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Category, Product } from '../types';

interface Banner { id: number | string; title: string; subtitle?: string | null; imageUrl: string; linkUrl?: string | null; }

interface HomePageProps {
  categories: Category[];
  products: Product[];
  banners: Banner[];
  onOpenShop: () => void;
  onCategorySelect: (categoryId: string) => void;
  onAddToCart: (product: Product) => void;
}

// Fruits removed from display list
const HIDDEN_CATEGORIES = ['fruits', 'fresh fruits', 'fruit'];

const CATEGORY_ICONS: Record<string, string> = {
  'ready foods': '🍱', 'groceries': '🛒', 'fresh vegetables': '🥦',
  'snacks': '🍿', 'dairy': '🥛', 'beauty & cosmetics': '💄',
  'office stationary': '✏️', 'dessert & bakery': '🍰', 'beverages': '🥤',
  'mitha paan': '🍃', 'pharma': '💊', 'electronics': '📱', 'fashion': '👕',
};

const HomePage = ({ categories, products, banners, onOpenShop, onCategorySelect, onAddToCart }: HomePageProps) => {
  const navigate = useNavigate();
  const [activeBanner, setActiveBanner] = useState(0);

  const visibleCategories = categories.filter(
    (c) => !HIDDEN_CATEGORIES.some((h) => c.name.toLowerCase().includes(h))
  );

  const featured = products.slice(0, 8);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setActiveBanner((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  return (
    <div className="home-page bg-[#fafafe]">
      {/* HERO */}
      <section className="ms-hero">
        <div className="ms-hero-blob -left-20 -top-20 h-72 w-72 bg-brand-300" />
        <div className="ms-hero-blob -right-20 top-10 h-96 w-96 bg-purple-300" />
        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-card">
                <Sparkles className="h-4 w-4 text-amber-400" /> Free delivery over ₹499
              </span>
              <h1 className="mt-5 font-serif text-5xl font-bold leading-tight text-brand-900 sm:text-6xl">
                Everything you need,<br /><span className="bg-gradient-to-r from-brand-600 to-purple-600 bg-clip-text text-transparent">delivered fast.</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-brand-600">
                Shop groceries, snacks, dairy, fashion and everyday essentials from ManayaStore — fresh and affordable.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={onOpenShop} className="btn-primary">
                  Start Shopping <ArrowRight className="h-4 w-4" />
                </button>
                <button onClick={() => navigate('/partner')} className="btn-secondary">
                  Become a Partner
                </button>
              </div>
            </div>

            <div className="relative hidden lg:block">
              {banners.length > 0 ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl shadow-brand-500/20">
                  {banners.map((b, i) => (
                    <img
                      key={b.id}
                      src={b.imageUrl}
                      alt={b.title}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === activeBanner ? 'opacity-100' : 'opacity-0'}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-gradient-to-br from-brand-500 to-purple-600 text-white shadow-2xl">
                  <div className="text-center">
                    <div className="text-7xl">🛍️</div>
                    <p className="mt-4 font-serif text-2xl font-bold">ManayaStore</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-brand-100 bg-white py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: Truck, title: 'Fast Delivery', desc: 'Within 2 hours' },
            { icon: ShieldCheck, title: 'Secure Payments', desc: '100% protected' },
            { icon: Headphones, title: '24/7 Support', desc: 'Always here' },
            { icon: Tag, title: 'Best Prices', desc: 'Everyday savings' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-900">{title}</p>
                <p className="text-xs text-brand-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-serif text-4xl font-bold text-brand-900">Shop by Category</h2>
          <p className="mt-2 text-brand-500">Browse our curated collections</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {visibleCategories.map((cat) => (
            <button key={cat.id} onClick={() => onCategorySelect(String(cat.id))} className="ms-cat-card">
              <span className="ms-cat-icon">{CATEGORY_ICONS[cat.name.toLowerCase()] || '📦'}</span>
              <span className="text-sm font-semibold text-brand-800">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-4xl font-bold text-brand-900">Featured Products</h2>
            <p className="mt-2 text-brand-500">Handpicked just for you</p>
          </div>
          <button onClick={onOpenShop} className="btn-secondary">View All <ArrowRight className="h-4 w-4" /></button>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {featured.map((p) => (
            <div key={p.id} className="ms-product-card">
              <div className="ms-product-image cursor-pointer" onClick={() => navigate(`/product/${p.id}`)}>
                {p.salePrice && p.salePrice < p.price ? <span className="ms-sale-badge">SALE</span> : null}
                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <span className="text-brand-300">No image</span>}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-brand-400">{p.category?.name || 'General'}</p>
                <h3 className="mt-1 line-clamp-2 font-serif text-base font-bold text-brand-900">{p.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-lg font-bold text-brand-700">₹{p.salePrice ?? p.price}</span>
                  {p.regularPrice && p.regularPrice > p.price ? <span className="text-sm text-brand-300 line-through">₹{p.regularPrice}</span> : null}
                </div>
                <button onClick={() => onAddToCart(p)} className="btn-primary mt-4 w-full py-2.5 text-sm">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-purple-600 p-10 text-center text-white shadow-2xl sm:p-14">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">Save more with the ManayaStore Shopping Card</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">Pay ₹999 and get ₹1,150 worth of groceries. One-time card, unlimited savings.</p>
          <button onClick={() => navigate('/partner/apply-shopping-card')} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5">
            Get Shopping Card <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;