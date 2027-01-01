import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { apiFetch } from '../api';
import type { CartItem, OrderRecord, SiteSettings, User } from '../types';

interface Props {
  cartItems: CartItem[];
  currentUser: User;
  settings: SiteSettings;
  onOrderPlaced: () => void;
}

export default function CheckoutPage({ cartItems, currentUser, settings, onOrderPlaced }: Props) {
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingPincode, setShippingPincode] = useState('');
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const subtotal = cartItems.reduce((sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.quantity, 0);
  const deliveryFee = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  const total = subtotal + deliveryFee;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (cartItems.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (shippingAddress.trim().length < 5) {
      setError('Please enter a full delivery address.');
      return;
    }

    setBusy(true);
    try {
      const order = await apiFetch<OrderRecord>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          shippingAddress: shippingAddress.trim(),
          shippingCity: shippingCity.trim() || undefined,
          shippingPincode: shippingPincode.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined,
          paymentMethod: 'cod',
          notes: notes.trim() || undefined,
        }),
      });
      setPlacedOrder(order);
      onOrderPlaced();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order.');
    } finally {
      setBusy(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-slate-900">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-slate-600">Order #{placedOrder.orderNumber} has been placed successfully.</p>
        <p className="mt-1 text-lg font-bold text-brand-700">Total: ₹{placedOrder.total} (Cash on Delivery)</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/dashboard" className="btn-primary">Track in Dashboard</Link>
          <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">Enter your delivery details to complete your order.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-bold text-slate-900">Delivery Address</h2>
          <label className="block text-sm font-semibold text-slate-700">
            Full address
            <textarea required rows={3} value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} className="input mt-1.5" placeholder="House / Flat, Street, Landmark" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              City
              <input value={shippingCity} onChange={(e) => setShippingCity(e.target.value)} className="input mt-1.5" placeholder="City" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Pincode
              <input value={shippingPincode} onChange={(e) => setShippingPincode(e.target.value)} className="input mt-1.5" placeholder="Pincode" />
            </label>
          </div>
          <label className="block text-sm font-semibold text-slate-700">
            Phone number
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="input mt-1.5" placeholder="+91 ..." />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Delivery notes <span className="font-normal text-slate-400">(optional)</span>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input mt-1.5" placeholder="Any delivery instructions" />
          </label>

          {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={busy || cartItems.length === 0} className="btn-primary flex-1 disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? 'Placing order…' : `Place Order (₹${total})`}
            </button>
            <Link to="/cart" className="btn-secondary">Back to Cart</Link>
          </div>
        </form>

        <div className="card h-fit p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            {cartItems.map((i) => (
              <div key={i.product.id} className="flex justify-between">
                <span className="text-slate-600">{i.product.name} × {i.quantity}</span>
                <span className="font-semibold">₹{(i.product.salePrice ?? i.product.price) * i.quantity}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-slate-600">
              <span>Delivery</span>
              <span className="font-semibold text-brand-600">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-brand-700">₹{total}</span>
            </div>
          </div>
          <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">Payment Method: Cash on Delivery (COD)</p>
        </div>
      </div>
    </div>
  );
}
