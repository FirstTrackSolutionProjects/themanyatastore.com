import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, Search, ShoppingBag, Sparkles, User as UserIcon, X } from 'lucide-react';
import { getHomeRouteForRole } from '../../auth';
import type { Category, SiteSettings, User } from '../../types';

interface Props {
  currentUser: User | null;
  categories: Category[];
  settings: SiteSettings;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop', end: false },
  { to: '/wishlist', label: 'Wishlist', end: false },
  { to: '/refer-earn', label: 'Refer & Earn', end: false },
  { to: '/learn', label: 'Learn', end: false },
  { to: '/pages/about', label: 'About', end: false },
];

export default function Header({
  currentUser,
  categories,
  settings,
  cartCount,
  wishlistCount,
  onOpenCart,
  onLogout,
}: Props) {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout();
  };

  const dashboardPath = getHomeRouteForRole(currentUser?.role);
  const dashboardLabel =
    currentUser?.role === 'super_admin'
      ? 'Owner Panel'
      : currentUser?.role === 'partner'
        ? 'Seller Hub'
        : 'Dashboard';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
      {settings.announcementText ? (
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-1.5 text-xs font-medium sm:px-6">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> {settings.announcementText}
            </span>
          </div>
        </div>
      ) : null}

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center gap-4 lg:h-20">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Manyatamart home">
            <img src="/images/Logo_Design.jpeg" alt="Manyatamart Logo" className="h-11 w-11 rounded-xl object-contain" />
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              Manyata<span className="text-brand-600">mart</span>
            </span>
          </Link>

          <form onSubmit={submitSearch} className="hidden flex-1 md:block">
            <div className="relative mx-auto max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search groceries, snacks, dairy…"
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </form>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.filter((item) => item.to !== '/wishlist').map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {currentUser ? (
              <div className="hidden items-center gap-1 sm:flex">
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {dashboardLabel}
                </Link>
                <span className="hidden items-center gap-1.5 px-2 text-sm font-medium text-slate-600 xl:inline-flex">
                  <UserIcon className="h-4 w-4" />
                  {currentUser.name.split(' ')[0]}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-red-600"
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50">
                  Login
                </Link>
                <Link to="/register" className="btn-primary px-4 py-2 text-sm">
                  Register
                </Link>
              </div>
            )}

            <Link
              to="/wishlist"
              className="relative grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
              aria-label="Open wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 active:scale-95"
              aria-label="Open cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="hidden gap-2 overflow-x-auto pb-3 lg:flex">
          {categories.slice(0, 9).map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search…"
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm outline-none"
              />
            </div>
          </form>
          <nav className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
                {item.to === '/wishlist' && wishlistCount > 0 ? ` (${wishlistCount})` : ''}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            {currentUser ? (
              <>
                <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="btn-primary">
                  {dashboardLabel}
                </Link>
                <button type="button" onClick={handleLogout} className="btn-secondary">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
