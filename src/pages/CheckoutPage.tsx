import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { CartItem } from '../types';

interface Props {
  cartItems: CartItem[];
}

export default function CheckoutPage({ cartItems }: Props) {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const unitPrice = (item: CartItem) => item.product.salePrice ?? item.product.price;
  const subtotal = cartItems.reduce((sum, i) => sum + unitPrice(i) * i.quantity, 0);
  const delivery = subtotal >= 499 || subtotal === 0 ? 0 : 40;
  const total = subtotal + delivery;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-slate-500">Complete your Manyatamart order details.</p>

      <div className="card mt-8 p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">Order Summary</h2>
        {orderPlaced ? (
          <div className="mt-6 rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-lg font-bold">Order confirmed!</p>
            <p className="mt-1 text-sm text-emerald-700">
              Thank you for shopping with Manyatamart. Total amount: ₹{total}.
            </p>
            <Link to="/shop" className="btn-primary mt-5">
              Continue Shopping
            </Link>
          </div>
        ) : cartItems.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Your cart is empty.</p>
        ) : (
          <>
            <div className="mt-4 space-y-2">
              {cartItems.map((i) => (
                <div key={i.product.id} className="flex justify-between text-sm">
                  <span>
                    {i.product.name} × {i.quantity}
                  </span>
                  <span className="font-semibold">₹{unitPrice(i) * i.quantity}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-brand-600">{delivery === 0 ? 'Free' : `₹${delivery}`}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
                <span>Total</span>
                <span className="text-brand-700">₹{total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOrderPlaced(true)}
              className="btn-primary mt-6 w-full"
            >
              Place Order
            </button>
          </>
        )}
        {!orderPlaced && (
          <Link to="/cart" className="btn-secondary mt-3 w-full">
            Back to Cart
          </Link>
        )}
      </div>
    </div>
  );
}