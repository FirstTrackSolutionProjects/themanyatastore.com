import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Loader2, MapPin, Tag, Zap } from 'lucide-react';
import { apiFetch, fetchActiveCoupons, validateCouponCode } from '../api';
import type { CartItem, OrderRecord, PromoCoupon, SavedAddress, SiteSettings, User } from '../types';

interface Props {
  cartItems: CartItem[];
  currentUser: User;
  settings: SiteSettings;
  defaultPincode?: string;
  etaMinutes?: number;
  onOrderPlaced: () => void;
}

export default function CheckoutPage({
  cartItems,
  currentUser,
  settings,
  defaultPincode = '',
  etaMinutes = 15,
  onOrderPlaced,
}: Props) {
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [availableCoupons, setAvailableCoupons] = useState<PromoCoupon[]>([]);
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingPincode, setShippingPincode] = useState(defaultPincode);
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '');
  const [saveAddress, setSaveAddress] = useState(true);
  const [deliverySlot, setDeliverySlot] = useState(`Express (${etaMinutes} mins)`);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.quantity,
    0
  );
  const deliveryFee = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  const handlingFee = cartItems.length > 0 ? Number(settings.handlingFee ?? 5) : 0;
  const discount = appliedCoupon?.discountAmount ?? 0;
  const total = Math.max(0, subtotal - discount + deliveryFee + handlingFee);

  const slots = [
    { id: `Express (${etaMinutes} mins)`, title: `Express Delivery`, sub: `In ~${etaMinutes} mins`, icon: Zap },
    { id: 'Today 6 PM – 9 PM', title: 'Today Evening', sub: '6:00 PM – 9:00 PM', icon: Clock },
    { id: 'Tomorrow 7 AM – 10 AM', title: 'Tomorrow Morning', sub: '7:00 AM – 10:00 AM', icon: Clock },
  ];

  useEffect(() => {
    void apiFetch<SavedAddress[]>('/api/customer/addresses')
      .then((list) => {
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setShippingAddress(def.line1 + (def.landmark ? `, ${def.landmark}` : ''));
          setShippingCity(def.city);
          setShippingPincode(def.pincode);
          if (def.phone) setCustomerPhone(def.phone);
          setSaveAddress(false);
        }
      })
      .catch(() => {});

    void fetchActiveCoupons()
      .then(setAvailableCoupons)
      .catch(() => {});
  }, []);

  const applySavedAddress = (addr: SavedAddress) => {
    setShippingAddress(addr.line1 + (addr.landmark ? `, ${addr.landmark}` : ''));
    setShippingCity(addr.city);
    setShippingPincode(addr.pincode);
    if (addr.phone) setCustomerPhone(addr.phone);
    setSaveAddress(false);
  };

  const applyCoupon = async (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponMsg(null);
    try {
      const res = await validateCouponCode(code, subtotal);
      setAppliedCoupon({ code: res.code, discountAmount: res.discountAmount });
      setCouponInput(res.code);
      setCouponMsg({ type: 'ok', text: `Saved ₹${res.discountAmount} with ${res.code}!` });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg({ type: 'err', text: err instanceof Error ? err.message : 'Invalid coupon.' });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (cartItems.length === 0) return setError('Your cart is empty.');
    if (shippingAddress.trim().length < 5) return setError('Please enter a full delivery address.');

    setBusy(true);
    try {
      if (saveAddress && shippingCity.trim() && /^\d{6}$/.test(shippingPincode.trim())) {
        await apiFetch('/api/customer/addresses', {
          method: 'POST',
          body: JSON.stringify({
            label: 'Home',
            line1: shippingAddress.trim(),
            city: shippingCity.trim(),
            pincode: shippingPincode.trim(),
            phone: customerPhone.trim() || undefined,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
      }

      const order = await apiFetch<OrderRecord>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          shippingAddress: shippingAddress.trim(),
          shippingCity: shippingCity.trim() || undefined,
          shippingPincode: shippingPincode.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined,
          paymentMethod: 'cod',
          couponCode: appliedCoupon?.code || undefined,
          deliverySlot,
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
        <p className="mt-2 text-sm text-slate-600">
          Order #{placedOrder.orderNumber} • {placedOrder.deliverySlot || deliverySlot}
        </p>
        <p className="mt-1 text-lg font-bold text-brand-700">Total: ₹{placedOrder.total} (Cash on Delivery)</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/dashboard" className="btn-primary">Track Order Live</Link>
          <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">Choose delivery address, slot & promo code.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="space-y-6 lg:col-span-2">
          <div className="card space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <MapPin className="h-5 w-5 text-brand-600" /> Delivery Address
            </h2>

            {savedAddresses.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-xl border border-brand-200 bg-brand-50/50 px-3 py-2 text-left text-xs transition hover:border-brand-400"
                  >
                    <p className="font-bold text-brand-800">{addr.label}</p>
                    <p className="max-w-[200px] truncate text-slate-600">{addr.line1}, {addr.pincode}</p>
                  </button>
                ))}
              </div>
            ) : null}

            <textarea
              required
              rows={2}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="input"
              placeholder="House / Flat, Street, Landmark"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <input value={shippingCity} onChange={(e) => setShippingCity(e.target.value)} className="input" placeholder="City" />
              <input value={shippingPincode} onChange={(e) => setShippingPincode(e.target.value)} className="input" placeholder="6-digit Pincode" />
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="input" placeholder="Phone (+91...)" />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
              Save this address to my account for 1-tap checkout next time
            </label>
          </div>

          <div className="card space-y-3 p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <Clock className="h-5 w-5 text-brand-600" /> Delivery Slot
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {slots.map(({ id, title, sub, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeliverySlot(id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    deliverySlot === id ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4 text-brand-600" />
                  <p className="mt-1.5 text-sm font-bold text-slate-900">{title}</p>
                  <p className="text-xs text-slate-500">{sub}</p>
                </button>
              ))}
            </div>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input mt-2" placeholder="Delivery notes (optional, e.g., leave at door)" />
          </div>

          {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

          <button type="submit" disabled={busy || cartItems.length === 0} className="btn-primary w-full py-3.5 text-base disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? 'Placing order…' : `Place Order • ₹${total}`}
          </button>
        </form>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Tag className="h-4 w-4 text-brand-600" /> Promo Coupon
            </h2>
            <div className="mt-3 flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code"
                className="input py-2 text-xs uppercase"
              />
              <button type="button" onClick={() => void applyCoupon()} className="btn-secondary px-4 py-2 text-xs">
                Apply
              </button>
            </div>
            {couponMsg ? (
              <p className={`mt-2 text-xs font-semibold ${couponMsg.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
                {couponMsg.text}
              </p>
            ) : null}
            {availableCoupons.length > 0 ? (
              <div className="mt-3 space-y-1.5">
                {availableCoupons.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => void applyCoupon(c.code)}
                    className="flex w-full items-center justify-between rounded-lg border border-dashed border-brand-300 bg-brand-50/60 px-2.5 py-1.5 text-left text-[11px] hover:bg-brand-50"
                  >
                    <span className="font-bold text-brand-800">{c.code}</span>
                    <span className="text-slate-500">{c.description}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Bill Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              {cartItems.map((i) => (
                <div key={i.product.id} className="flex justify-between">
                  <span className="text-slate-600">{i.product.name} × {i.quantity}</span>
                  <span className="font-semibold">₹{(i.product.salePrice ?? i.product.price) * i.quantity}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-slate-100 pt-2 text-slate-600">
                <span>Item total</span><span>₹{subtotal}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Coupon ({appliedCoupon?.code})</span><span>−₹{discount}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-600">
                <span>Handling fee</span><span>₹{handlingFee}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-emerald-600">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
                <span>Grand total</span><span className="text-brand-700">₹{total}</span>
              </div>
            </div>
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">Payment Method: Cash on Delivery (COD)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
