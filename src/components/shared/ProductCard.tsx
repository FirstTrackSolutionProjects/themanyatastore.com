import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Heart,
  MessageSquareText,
  Share2,
  ShoppingCart,
  Star,
  Zap,
} from 'lucide-react';
import ProductImage from './ProductImage';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  cartQuantity?: number;
  isWishlisted: boolean;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: number) => void;
}

export default function ProductCard({
  product,
  cartQuantity = 0,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const navigate = useNavigate();
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(false);

  const effectivePrice = product.salePrice ?? product.price;
  const originalPrice =
    product.regularPrice && product.regularPrice > effectivePrice
      ? product.regularPrice
      : product.salePrice && product.salePrice < product.price
      ? product.price
      : null;
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100)
    : 0;

  const rating = product.rating ?? 4.5;
  const reviewCount = product.reviewCount ?? 12;

  const handleAddToCart = () => {
    onAddToCart(product);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleBuyNow = () => {
    onAddToCart(product);
    navigate('/checkout');
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/product/${product.id}`;
    const shareText = `Check out ${product.name} (${product.unit ?? 'Essentials'}) at ₹${effectivePrice} on Manyatamart!`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} — Manyatamart`,
          text: shareText,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fall through to clipboard copy if user cancels or share fails
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(true);
      window.setTimeout(() => setShareFeedback(false), 1800);
    } catch {
      window.prompt('Copy product link:', shareUrl);
    }
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-black/5 transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      {/* Discount / Sale badge */}
      {discountPercent > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-accent-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
          {discountPercent}% OFF
        </span>
      )}

      {/* Top-right floating Wishlist & Share buttons */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          className={`grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm ring-1 ring-slate-200/80 transition hover:scale-105 ${
            isWishlisted ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label={`Share ${product.name}`}
          title={shareFeedback ? 'Link copied!' : 'Share product'}
          className={`grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm ring-1 ring-slate-200/80 transition hover:scale-105 ${
            shareFeedback ? 'text-emerald-600' : 'text-slate-500 hover:text-brand-600'
          }`}
        >
          {shareFeedback ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Product image */}
      <Link to={`/product/${product.id}`} className="relative block overflow-hidden bg-slate-50">
        <div className="grid aspect-square place-items-center overflow-hidden">
          <div className="h-full w-full transition duration-300 group-hover:scale-105">
            <ProductImage product={product} />
          </div>
        </div>
        {shareFeedback && (
          <div className="absolute inset-x-3 bottom-2 rounded-lg bg-slate-900/90 px-2.5 py-1 text-center text-[11px] font-semibold text-white">
            Link copied!
          </div>
        )}
      </Link>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
          <span className="truncate">{product.category?.name ?? 'Essentials'}</span>
          {product.unit ? (
            <span className="shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 font-semibold text-brand-700">
              {product.unit}
            </span>
          ) : null}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-1.5 line-clamp-2 font-serif text-base font-bold leading-snug text-slate-900 transition hover:text-brand-700"
        >
          {product.name}
        </Link>

        {/* Rating & Brand */}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
            <span className="font-normal text-amber-600/80">({reviewCount})</span>
          </span>
          <span className="text-[11px] font-semibold text-emerald-600">
            {product.inStock === false ? 'Out of stock' : 'In Stock'}
          </span>
        </div>

        {/* Short description */}
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {product.description || 'Quality everyday essential carefully sourced by Manyatamart.'}
        </p>

        {/* Price */}
        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-brand-700">₹{effectivePrice}</span>
          {originalPrice ? (
            <span className="text-xs text-slate-400 line-through">₹{originalPrice}</span>
          ) : null}
          {originalPrice ? (
            <span className="text-[11px] font-semibold text-emerald-600">
              Save ₹{originalPrice - effectivePrice}
            </span>
          ) : null}
        </div>

        {/* Action buttons: Add to Cart + Buy Now + Review */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.inStock === false}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition active:scale-[0.98] sm:text-sm ${
              addedFeedback
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'btn-primary py-2.5'
            }`}
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" /> Added!
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                {cartQuantity > 0 ? `Add to Cart (${cartQuantity})` : 'Add to Cart'}
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.inStock === false}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-2.5 py-2 text-xs font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-100 active:scale-[0.98]"
            >
              <Zap className="h-3.5 w-3.5" /> Buy Now
            </button>

            <Link
              to={`/product/${product.id}#reviews`}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <MessageSquareText className="h-3.5 w-3.5" /> Review
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
