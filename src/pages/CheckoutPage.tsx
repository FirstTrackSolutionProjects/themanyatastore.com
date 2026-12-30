import { Link } from 'react-router-dom';
import type { CartItem } from '../types';

interface Props {
  cartItems: CartItem[];
}

export default function CheckoutPage({ cartItems }: Props) {
  const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-slate-500">Complete your order details.</p>

      <div className="card mt-8 p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">Order Summary</h2>
        {cartItems.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Your cart is empty.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {cartItems.map((i) => (
              <div key={i.product.id} className="flex justify-between text-sm">
                <span>{i.product.name} × {i.quantity}</span>
                <span className="font-semibold">₹{i.product.price * i.quantity}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-brand-700">₹{subtotal}</span>
            </div>
          </div>
        )}
        <button className="btn-primary mt-6 w-full">Place Order</button>
        <Link to="/cart" className="btn-secondary mt-3 w-full">Back to Cart</Link>
      </div>
    </div>
  );
}