import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/shared/Header';
import Footer from './components/shared/Footer';
import ScrollToTop from './components/shared/ScrollToTop';
import CartDrawer from './components/shared/CartDrawer';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReferEarnPage from './pages/ReferEarnPage';
import LearnPage from './pages/LearnPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import PartnerDashboardPage from './pages/PartnerDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { clearSession, fetchCurrentUser, getHomeRouteForRole, saveSession, type AuthResponse } from './auth';
import { DEFAULT_SITE_SETTINGS, fetchCategories, fetchProducts, fetchSiteSettings } from './api';
import type { CartItem, Category, Product, SiteSettings, User, UserRole } from './types';

const CART_STORAGE_KEY = 'manyatamart_cart';
const WISHLIST_STORAGE_KEY = 'manyatamart_wishlist';

const getStoredUser = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const getStoredCart = (): CartItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getStoredWishlist = (): number[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : [];
  } catch {
    return [];
  }
};

function RequireRole({
  user,
  roles,
  children,
}: {
  user: User | null;
  roles: UserRole[];
  children: JSX.Element;
}) {
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!roles.includes(user.role)) return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cartItems, setCartItems] = useState<CartItem[]>(getStoredCart);
  const [wishlistIds, setWishlistIds] = useState<number[]>(getStoredWishlist);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [pincode, setPincode] = useState(() => localStorage.getItem('manyatamart_pincode') || '700001');
  const [etaMinutes, setEtaMinutes] = useState<number>(15);
  const [catalogError, setCatalogError] = useState('');

  const loadCatalog = useCallback(async () => {
    setCatalogError('');
    try {
      const [productList, categoryList, siteSettings] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchSiteSettings(),
      ]);
      setProducts(productList);
      setCategories(categoryList);
      setSettings(siteSettings);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to reach store server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    void fetchCurrentUser().then((user) => {
      if (user) setCurrentUser(user);
    });
  }, [loadCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const handleAuthenticated = (response: AuthResponse) => {
    saveSession(response);
    setCurrentUser(response.user);
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    navigate('/');
  };

  const addToCart = (product: Product, quantityToAdd = 1) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item
        );
      }
      return [...current, { product, quantity: quantityToAdd }];
    });
  };

  const toggleWishlist = (productId: number) => {
    setWishlistIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((current) => current.filter((item) => item.product.id !== productId));
      return;
    }
    setCartItems((current) =>
      current.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeItem = (productId: number) =>
    setCartItems((current) => current.filter((item) => item.product.id !== productId));

  const clearCart = () => setCartItems([]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.product.salePrice ?? item.product.price) * item.quantity, 0);

  return (
    <div className="min-h-screen bg-cream">
      <ScrollToTop />
      <Header
        currentUser={currentUser}
        categories={categories}
        settings={settings}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        onLogout={handleLogout}
      />

      {catalogError ? (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span>{catalogError}</span>
            <button type="button" onClick={() => void loadCatalog()} className="font-bold underline">
              Retry
            </button>
          </div>
        </div>
      ) : null}

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                categories={categories}
                products={products}
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
              />
            }
          />
          <Route
            path="/shop"
            element={
              <ShopPage
                categories={categories}
                products={products}
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                loading={loading}
              />
            }
          />
          <Route
            path="/product/:productId"
            element={
              <ProductDetailPage
                products={products}
                wishlistIds={wishlistIds}
                currentUser={currentUser}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <WishlistPage
                products={products}
                wishlistIds={wishlistIds}
                cartItems={cartItems}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                cartItems={cartItems}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <RequireRole user={currentUser} roles={['customer', 'partner', 'super_admin']}>
                <CheckoutPage
                  cartItems={cartItems}
                  currentUser={currentUser!}
                  settings={settings}
                  defaultPincode={pincode}
                  etaMinutes={etaMinutes}
                  onOrderPlaced={clearCart}
                />
              </RequireRole>
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireRole user={currentUser} roles={['customer', 'partner', 'super_admin']}>
                <CustomerDashboardPage onProfileUpdated={setCurrentUser} />
              </RequireRole>
            }
          />
          <Route
            path="/partner/dashboard"
            element={
              <RequireRole user={currentUser} roles={['partner', 'super_admin']}>
                <PartnerDashboardPage categories={categories} onCatalogChanged={() => void loadCatalog()} />
              </RequireRole>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireRole user={currentUser} roles={['super_admin']}>
                <AdminDashboardPage onSettingsUpdated={setSettings} onCatalogChanged={() => void loadCatalog()} />
              </RequireRole>
            }
          />
          <Route path="/login" element={<LoginPage onAuthenticated={handleAuthenticated} />} />
          <Route path="/register" element={<RegisterPage onAuthenticated={handleAuthenticated} />} />
          <Route path="/refer-earn" element={<ReferEarnPage currentUser={currentUser} />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/pages/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route
            path="/account"
            element={<Navigate to={currentUser ? getHomeRouteForRole(currentUser.role) : '/login'} replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <CartDrawer
        open={cartOpen}
        cartItems={cartItems}
        settings={settings}
        etaMinutes={etaMinutes}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />

      {cartCount > 0 && !cartOpen ? (
        <div className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-brand-700 px-5 py-3.5 text-white shadow-2xl shadow-brand-900/30 transition hover:bg-brand-800 active:scale-[0.99]"
          >
            <div className="text-left">
              <p className="text-xs font-medium text-brand-100">{cartCount} item{cartCount > 1 ? 's' : ''} • {etaMinutes} min delivery</p>
              <p className="text-base font-bold">₹{cartTotal}</p>
            </div>
            <span className="rounded-xl bg-white/15 px-3.5 py-1.5 text-sm font-bold">View Cart →</span>
          </button>
        </div>
      ) : null}

      <Footer categories={categories} />
    </div>
  );
}
