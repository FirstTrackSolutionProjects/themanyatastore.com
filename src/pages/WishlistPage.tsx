import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import ProductCard from '../components/shared/ProductCard';
import type { CartItem, Product } from '../types';

interface WishlistPageProps {
  products: Product[];
  wishlistIds: number[];
  cartItems: CartItem[];
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: number) => void;
}

export default function WishlistPage({
  products,
  wishlistIds,
  cartItems,
  onAddToCart,
  onToggleWishlist,
}: WishlistPageProps) {
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const cartQtyById = new Map(cartItems.map((item) => [item.product.id, item.quantity]));

  if (wishlistedProducts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-rose-50 text-rose-500">
          <Heart className="h-9 w-9" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-slate-900">Your wishlist is empty</h1>
        <p className="mt-2 text-base text-slate-500">
          Tap the heart icon on any product to save it here for later.
        </p>
        <Link to="/shop" className="btn-primary mt-8">
          Browse Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-500">Saved Items</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-500">{wishlistedProducts.length} saved product(s)</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {wishlistedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            cartQuantity={cartQtyById.get(product.id) ?? 0}
            isWishlisted={true}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
          />
        ))}
      </div>
    </div>
  );
}
