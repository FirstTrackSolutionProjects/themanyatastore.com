import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2, Truck, X, Zap } from 'lucide-react';
import type { CartItem, SiteSettings } from '../../types';

interface CartDrawerProps {
  open: boolean;
  cartItems: CartItem[];
  settings: SiteSettings;
  etaMinutes: number;
  onClose: () => void;
  onUpdateQuantity: (productId: number, qty: number) => void;
  onRemoveItem: (productId: number) => void;
}

export default function CartDrawer({
  open,
  cartItems,
  settings,
  etaMinutes,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product.salePrice ?? item.product.price) * item.quantity,
    0
  );
  const threshold = settings.freeDeliveryThreshold || 499;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));
  const deliveryFee = subtotal === 0 || subtotal >= threshold ? 0 : settings.deliveryFee;
  const handlingFee = subtotal === 0 ? 0 : Number(settings.handlingFee ?? 5);
  const grandTotal = subtotal + deliveryFee + handlingFee;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button
        type="button"
        aria-label="Close cart drawer"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Your Cart</h2>
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <Zap className="h-3.5 w-3.5" /> Delivery in {etaMinutes} mins
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {cartItems.length > 0 ? (
          <div className="border-b border-slate-100 bg-brand-50/70 px-5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-800">
              <Truck className="h-3.5 w-3.5" />
              {remaining > 0
                ? `Add ₹${remaining.toFixed(0)} more for FREE delivery!`
                : 'You unlocked FREE delivery!'}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cartItems.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">Your cart is empty</p>
                <p className="mt-1 text-xs text-slate-500">Add fresh groceries & essentials to get started.</p>
                <Link to="/shop" onClick={onClose} className="btn-primary mt-5 py-2.5 text-sm">
                  Start Shopping
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map((item) => {
                const unitPrice = item.product.salePrice ?? item.product.price;
                return (
                  <div key={item.product.id} className="flex gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-50">
                      {item.product.imageUrl ? (
                        <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-contain p-1" />
                      ) : (
                        <ShoppingBag className="h-5 w-5 text-slate-300" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="line-clamp-1 text-sm font-semibold text-slate-900">{item.product.name}</p>
                          <p className="text-[11px] text-slate-400">{item.product.unit ?? '1 unit'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-slate-400 hover:text-red-500"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-brand-200 bg-brand-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="px-2.5 py-0.5 text-sm font-bold text-brand-700 hover:bg-brand-100"
                          >
                            −
                          </button>
                          <span className="px-2 text-xs font-bold text-brand-900">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="px-2.5 py-0.5 text-sm font-bold text-brand-700 hover:bg-brand-100"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-bold text-slate-900">₹{unitPrice * item.quantity}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cartItems.length > 0 ? (
          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between"><span>Item total</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between"><span>Handling fee</span><span>₹{handlingFee}</span></div>
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span className={deliveryFee === 0 ? 'font-bold text-emerald-600' : ''}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                <span>Grand total</span>
                <span className="text-brand-700">₹{grandTotal}</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link to="/cart" onClick={onClose} className="btn-secondary py-2.5 text-sm">
                View Cart
              </Link>
              <Link to="/checkout" onClick={onClose} className="btn-primary py-2.5 text-sm">
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
