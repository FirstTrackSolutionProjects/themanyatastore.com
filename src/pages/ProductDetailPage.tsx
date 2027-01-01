import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Heart,
  MessageSquareText,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import ProductImage from '../components/shared/ProductImage';
import type { Product, ProductReview, User } from '../types';

interface Props {
  products: Product[];
  wishlistIds: number[];
  currentUser: User | null;
  onAddToCart: (p: Product, quantity?: number) => void;
  onToggleWishlist: (productId: number) => void;
}

const REVIEWS_STORAGE_PREFIX = 'manyatamart_reviews_';

const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'default-1',
    author: 'Priya S.',
    rating: 5,
    comment: 'Very fresh quality and delivered quickly. Packaging was clean and intact.',
    date: '12 Dec 2026',
  },
  {
    id: 'default-2',
    author: 'Rahul M.',
    rating: 4,
    comment: 'Good value for money. Exactly as described on Manyatamart.',
    date: '20 Dec 2026',
  },
];

function loadProductReviews(productId: number): ProductReview[] {
  try {
    const raw = localStorage.getItem(`${REVIEWS_STORAGE_PREFIX}${productId}`);
    if (!raw) return DEFAULT_REVIEWS;
    const parsed = JSON.parse(raw) as ProductReview[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_REVIEWS;
  } catch {
    return DEFAULT_REVIEWS;
  }
}

export default function ProductDetailPage({
  products,
  wishlistIds,
  currentUser,
  onAddToCart,
  onToggleWishlist,
}: Props) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const product = products.find((p) => String(p.id) === productId);

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(false);

  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    product ? loadProductReviews(product.id) : DEFAULT_REVIEWS
  );
  const [reviewerName, setReviewerName] = useState(currentUser?.name ?? '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    setShareFeedback(false);
    setReviewSubmitted(false);
    if (product) {
      setReviews(loadProductReviews(product.id));
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-slate-700">Product not found</p>
        <Link to="/shop" className="btn-primary mt-6">
          Back to shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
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

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.rating ?? 4.5;

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNow = () => {
    onAddToCart(product, quantity);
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
      // fallback to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(true);
      window.setTimeout(() => setShareFeedback(false), 2000);
    } catch {
      window.prompt('Copy product link:', shareUrl);
    }
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    const newReview: ProductReview = {
      id: `${Date.now()}`,
      author: reviewerName.trim() || 'Verified Shopper',
      rating: reviewRating,
      comment: reviewComment.trim(),
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    const next = [newReview, ...reviews];
    setReviews(next);
    try {
      localStorage.setItem(`${REVIEWS_STORAGE_PREFIX}${product.id}`, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setReviewComment('');
    setReviewRating(5);
    setReviewSubmitted(true);
    window.setTimeout(() => setReviewSubmitted(false), 2500);
  };

  const specEntries = product.specifications ? Object.entries(product.specifications) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Product Image */}
        <div className="card relative overflow-hidden p-6">
          {discountPercent > 0 && (
            <span className="absolute left-6 top-6 z-10 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
          <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-slate-50">
            <ProductImage product={product} className="p-6" />
          </div>
        </div>

        {/* Product Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
              {product.category?.name ?? 'Essentials'}
            </span>
            {product.brand && (
              <span className="text-xs font-semibold text-slate-500">by {product.brand}</span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {product.inStock === false ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            {product.unit ? (
              <span className="font-medium text-slate-500">Pack Size: {product.unit}</span>
            ) : null}
            <a
              href="#reviews"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {avgRating.toFixed(1)} ({reviews.length} reviews)
            </a>
          </div>

          {/* Price */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-brand-700">₹{effectivePrice}</span>
            {originalPrice ? (
              <>
                <span className="text-lg text-slate-400 line-through">₹{originalPrice}</span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                  Save ₹{originalPrice - effectivePrice} ({discountPercent}% off)
                </span>
              </>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-slate-400">Inclusive of all taxes</p>

          {/* Description */}
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            {product.description || 'A trusted everyday essential, carefully sourced and delivered to your door by Manyatamart.'}
          </p>

          {/* Quantity selector */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-700">Quantity:</span>
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="grid h-10 w-10 place-items-center text-lg font-semibold text-slate-700 hover:bg-slate-50"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-bold text-slate-900">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="grid h-10 w-10 place-items-center text-lg font-semibold text-slate-700 hover:bg-slate-50"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* Primary Buttons: Add to Cart + Buy Now */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.inStock === false}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition active:scale-[0.98] ${
                addedFeedback
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
                  : 'btn-primary'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.inStock === false}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-600 bg-brand-50 px-6 py-3.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100 active:scale-[0.98]"
            >
              <Zap className="h-4 w-4" /> Buy Now
            </button>
          </div>

          {/* Secondary Buttons: Wishlist, Share, Review */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                isWishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              {isWishlisted ? 'Wishlisted' : 'Wishlist'}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                shareFeedback
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {shareFeedback ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {shareFeedback ? 'Copied!' : 'Share'}
            </button>

            <a
              href="#reviews"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              <MessageSquareText className="h-4 w-4" /> Review
            </a>
          </div>

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <div className="card mt-8 p-5">
              <h2 className="font-display text-lg font-bold text-slate-900">Product Highlights</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Delivery & Trust */}
          <div className="mt-6 grid grid-cols-2 gap-3">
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

      {/* Product Specifications */}
      {specEntries.length > 0 && (
        <section className="card mt-12 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900">Product Details & Specifications</h2>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <tbody>
                {product.brand && (
                  <tr className="border-b border-slate-100">
                    <th className="w-1/3 bg-slate-50 px-4 py-3 font-semibold text-slate-700">Brand</th>
                    <td className="px-4 py-3 text-slate-600">{product.brand}</td>
                  </tr>
                )}
                <tr className="border-b border-slate-100">
                  <th className="w-1/3 bg-slate-50 px-4 py-3 font-semibold text-slate-700">Category</th>
                  <td className="px-4 py-3 text-slate-600">{product.category?.name ?? 'Essentials'}</td>
                </tr>
                {specEntries.map(([label, value], idx) => (
                  <tr key={label} className={idx < specEntries.length - 1 ? 'border-b border-slate-100' : ''}>
                    <th className="w-1/3 bg-slate-50 px-4 py-3 font-semibold text-slate-700">{label}</th>
                    <td className="px-4 py-3 text-slate-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Customer Reviews Section */}
      <section id="reviews" className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="card p-6 sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Customer Reviews</h2>
              <p className="mt-1 text-sm text-slate-500">
                Average rating {avgRating.toFixed(1)} out of 5 based on {reviews.length} review(s)
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-lg font-bold text-amber-700">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              {avgRating.toFixed(1)}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{rev.author}</p>
                  <span className="text-xs text-slate-400">{rev.date}</span>
                </div>
                <div className="mt-1 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${
                        star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card h-fit p-6 sm:p-8">
          <h3 className="font-display text-xl font-bold text-slate-900">Write a Review</h3>
          <p className="mt-1 text-xs text-slate-500">Share your experience with {product.name}</p>

          <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name</label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Amit Kumar"
                className="input py-2.5"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Rating</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="rounded-lg p-1 transition hover:bg-amber-50"
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Your Review</label>
              <textarea
                rows={4}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell shoppers what you liked about this product…"
                className="input resize-none"
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              Submit Review
            </button>

            {reviewSubmitted && (
              <p className="text-center text-xs font-semibold text-emerald-600">
                Thank you! Your review has been added.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
