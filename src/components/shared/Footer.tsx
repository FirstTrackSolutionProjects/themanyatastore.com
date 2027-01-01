import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, Twitter } from 'lucide-react';
import type { Category } from '../../types';

interface Props {
  categories: Category[];
}

const COMPANY_LINKS = [
  { to: '/pages/about', label: 'About us' },
  { to: '/refer-earn', label: 'Refer & Earn' },
  { to: '/learn', label: 'Learn' },
  { to: '/contact', label: 'Partner with us' },
];

const HELP_LINKS = [
  { to: '/contact', label: 'Contact us' },
  { to: '/learn#faq', label: 'FAQs' },
  { to: '/learn#shopping', label: 'Orders & delivery' },
  { to: '/privacy-policy', label: 'Privacy policy' },
];

const linkClass = 'transition hover:text-brand-600';

export default function Footer({ categories }: Props) {
  const categoryLinks = categories.slice(0, 10);

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-brand-50/60">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-display text-lg font-bold text-slate-900">Groceries delivered to your door</p>
            <p className="text-sm text-slate-500">Fresh essentials, daily staples and household needs in one place.</p>
          </div>
          <Link to="/shop" className="btn-primary">
            Shop now
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link
              to="/"
              className="flex items-center gap-2.5"
              aria-label="Manyatamart home"
            >
              {/* Brand Logo */}
              <img
                src="/images/Logo_Design.jpeg"
                alt="Manyatamart"
                className="h-10 w-10 rounded-xl object-contain"
              />

              {/* Brand Name */}
              <span className="font-display text-xl font-bold text-slate-900">
                Manyata<span className="text-brand-600">mart</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Your everyday grocery store. Quality products, fair prices and fast delivery.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Facebook, label: 'Facebook' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-brand-600 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Categories</h4>
            <ul className="mt-4 grid gap-2 text-sm text-slate-500">
              {categoryLinks.map((category) => (
                <li key={category.id}>
                  <Link to={`/shop?category=${category.id}`} className={linkClass}>
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Company</h4>
            <ul className="mt-4 grid gap-2 text-sm text-slate-500">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Help & support</h4>
            <ul className="mt-4 grid gap-2 text-sm text-slate-500">
              {HELP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900">Get offers in your inbox</h4>
            <p className="mt-3 text-sm text-slate-500">Weekly deals and new arrivals, straight to your email.</p>
            <form className="mt-4 flex gap-2" onSubmit={(event) => event.preventDefault()}>
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="email" required placeholder="you@email.com" className="input pl-9" aria-label="Email address" />
              </div>
              <button type="submit" className="btn-primary px-4" aria-label="Subscribe">
                →
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Manyatamart. All rights reserved.</p>
          <p>manyatamart.com</p>
        </div>
      </div>
    </footer>
  );
}
