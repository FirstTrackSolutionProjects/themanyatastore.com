import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star, Truck, ShieldCheck } from 'lucide-react';
import type { Product } from '../types';

interface Props {
  products: Product[];
  onAddToCart: (p: Product) => void;
}

export default function ProductDetailPage({ products, onAddToCart }: Props) {
  const { productId } = useParams();
  const product = products.find((p) => String(p.id) === productId);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-slate-700">Product not found</p>
        <Link to="/shop" className="btn-primary mt-6">Back to shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="card overflow-hidden p-6">
          <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-slate-50">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-6" />
            ) : (
              <span className="text-sm text-slate-400">No image</span>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
            {product.category?.name ?? 'Essentials'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex items-center gap-1 text-accent-500">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            <span className="ml-2 text-xs text-slate-500">(128 reviews)</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-brand-700">₹{product.price}</span>
            {product.regularPrice && product.regularPrice > product.price && (
              <span className="text-lg text-slate-400 line-through">₹{product.regularPrice}</span>
            )}
          </div>

          <p className="mt-5 text-base leading-relaxed text-slate-600">
            {product.description || 'A trusted everyday essential, carefully sourced and delivered fresh to your door.'}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => onAddToCart(product)} className="btn-primary flex-1">
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="card flex items-center gap-3 p-4">
              <Truck className="h-5 w-5 text-brand-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Free delivery</p>
                <p className="text-xs text-slate-500">Orders above ₹499</p>
              </div>
            </div>
            <div className="card flex items-center gap-3 p-4">
              <ShieldCheck className="h-5 w-5 text-brand-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Secure checkout</p>
                <p className="text-xs text-slate-500">100% protected</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}