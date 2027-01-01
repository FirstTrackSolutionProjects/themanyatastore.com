import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import ProductImage from '../components/shared/ProductImage';
import type { CartItem } from '../types';

interface Props {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: number, qty: number) => void;
  onRemoveItem: (productId: number) => void;
}

export default function CartPage({ cartItems, onUpdateQuantity, onRemoveItem }: Props) {
  const unitPrice = (item: CartItem) => item.product.salePrice ?? item.product.price;
  const subtotal = cartItems.reduce((sum, item) => sum + unitPrice(item) * item.quantity, 0);
  const delivery = subtotal >= 499 || subtotal === 0 ? 0 : 40;

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-base text-slate-500">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn-primary mt-8">
          Start Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Shopping Cart</h1>
      <p className="mt-1 text-sm text-slate-500">{cartItems.length} item(s) in your cart</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cartItems.map((item) => (
            <div key={item.product.id} className="card flex gap-4 p-4">
              <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50">
                <ProductImage product={item.product} className="p-2" />
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/product/${item.product.id}`} className="text-sm font-bold text-slate-900 hover:text-brand-700">
                      {item.product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">{item.product.unit ?? item.product.category?.name ?? 'Essentials'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.product.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                    aria-label={`Remove ${item.product.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-base font-bold text-brand-700">₹{unitPrice(item) * item.quantity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card h-fit p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className="font-semibold text-brand-600">{delivery === 0 ? 'Free' : `₹${delivery}`}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span className="text-base font-bold text-slate-900">Total</span>
              <span className="font-display text-xl font-bold text-brand-700">₹{subtotal + delivery}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary mt-6 w-full">
            Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
