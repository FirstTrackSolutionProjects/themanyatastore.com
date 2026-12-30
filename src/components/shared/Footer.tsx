import { Link } from 'react-router-dom';
import { ShoppingBag, Mail, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold text-slate-900">
                Manaya<span className="text-brand-600">Store</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Your one-stop shop for groceries, snacks, dairy, bakery and everyday essentials — delivered fast.
            </p>
            <div className="mt-5 flex gap-2">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-brand-600 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Shop</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-500">
              <li><Link to="/shop" className="hover:text-brand-600">All Products</Link></li>
              <li><Link to="/shop" className="hover:text-brand-600">Categories</Link></li>
              <li><Link to="/shop" className="hover:text-brand-600">Offers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Company</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-500">
              <li><Link to="/pages/about" className="hover:text-brand-600">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-brand-600">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Stay updated</h4>
            <p className="mt-3 text-sm text-slate-500">Get offers & new arrivals in your inbox.</p>
            <form className="mt-4 flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="email" placeholder="you@email.com" className="input pl-9" />
              </div>
              <button className="btn-primary px-4">→</button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} ManayaStore. All rights reserved.</p>
          <p>Made with care for everyday shoppers.</p>
        </div>
      </div>
    </footer>
  );
}