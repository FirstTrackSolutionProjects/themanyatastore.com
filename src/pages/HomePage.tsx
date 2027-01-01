import { ArrowRight, Gift, Headphones, ShieldCheck, Tag, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImage from '../components/shared/ProductImage';
import { filterStoreCategories } from '../data/catalog';
import type { Category, Product } from '../types';

interface HomePageProps {
  categories: Category[];
  products: Product[];
  onAddToCart: (product: Product) => void;
}

const TRUST_ITEMS = [
  { icon: Truck, title: 'Fast Delivery', desc: 'Right to your door' },
  { icon: ShieldCheck, title: 'Secure Payments', desc: '100% protected' },
  { icon: Headphones, title: '24/7 Support', desc: 'Always here to help' },
  { icon: Tag, title: 'Best Prices', desc: 'Everyday savings' },
];

const HomePage = ({ categories, products, onAddToCart }: HomePageProps) => {
  const visibleCategories = filterStoreCategories(categories);
  const featured = products.slice(0, 8);

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="ms-hero">
        <div className="ms-hero-blob -left-20 -top-20 h-72 w-72 bg-brand-300" />
        <div className="ms-hero-blob -right-20 top-10 h-96 w-96 bg-purple-200" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-soft">
              Free delivery over ₹499
            </span>
            <h1 className="mt-5 font-serif text-5xl font-bold leading-tight text-brand-900 sm:text-6xl">
              Groceries & essentials,
              <br />
              <span className="bg-gradient-to-r from-brand-600 to-purple-600 bg-clip-text text-transparent">delivered fast.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-brand-700">
              Shop vegetables, dairy, snacks, bakery, personal care and everyday staples from ManyataStore, all at fair prices.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary">
                Start Shopping <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="btn-secondary">
                Create an account
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-white shadow-2xl shadow-brand-500/20">
              <img src="/images/photos/background_iamges.jpg" alt="ManyataStore grocery aisle" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-brand-100 bg-white py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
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

      {/* CATEGORIES WITH IMAGES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-serif text-4xl font-bold text-brand-900">Shop by Category</h2>
          <p className="mt-2 text-brand-500">Everything for your kitchen, home and family</p>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {visibleCategories.map((category) => (
            <Link key={category.id} to={`/shop?category=${category.id}`} className="ms-cat-card">
              <span className="ms-cat-image">
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                ) : (
                  <span className="text-2xl" aria-hidden="true">🧴</span>
                )}
              </span>
              <span className="text-center text-xs font-semibold leading-tight text-brand-900 sm:text-sm">{category.name}</span>
            </Link>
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
          <Link to="/shop" className="btn-secondary">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {featured.map((product) => (
            <div key={product.id} className="ms-product-card">
              <Link to={`/product/${product.id}`} className="ms-product-image">
                {product.salePrice && product.salePrice < product.price ? <span className="ms-sale-badge">SALE</span> : null}
                <ProductImage product={product} />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-brand-400">{product.unit ?? product.category?.name ?? 'Essentials'}</p>
                <Link to={`/product/${product.id}`} className="mt-1 line-clamp-2 font-serif text-base font-bold text-brand-900 hover:text-brand-700">
                  {product.name}
                </Link>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-lg font-bold text-brand-700">₹{product.salePrice ?? product.price}</span>
                  {product.regularPrice && product.regularPrice > product.price ? (
                    <span className="text-sm text-brand-300 line-through">₹{product.regularPrice}</span>
                  ) : null}
                </div>
                <button type="button" onClick={() => onAddToCart(product)} className="btn-primary mt-4 w-full py-2.5 text-sm">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REFER & EARN CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-purple-600 p-10 text-center text-white shadow-2xl sm:p-14">
          <Gift className="mx-auto h-10 w-10 text-white/90" />
          <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">Refer friends and earn rewards</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Share your invite code. When your friend places their first order, you both get reward points.
          </p>
          <Link
            to="/refer-earn"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5"
          >
            Refer & Earn <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
