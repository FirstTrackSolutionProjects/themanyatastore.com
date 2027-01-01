import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/shared/Header';
import Footer from './components/shared/Footer';
import ScrollToTop from './components/shared/ScrollToTop';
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
import { clearSession, saveSession, type AuthResponse } from './auth';
import { fetchCategories, fetchProducts } from './api';
import type { CartItem, Category, Product, User } from './types';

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

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>(getStoredCart);
  const [wishlistIds, setWishlistIds] = useState<number[]>(getStoredWishlist);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchProducts(), fetchCategories()]).then(([productList, categoryList]) => {
      if (cancelled) return;
      setProducts(productList);
      setCategories(categoryList);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-cream">
      <ScrollToTop />
      <Header
        currentUser={currentUser}
        categories={categories}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => navigate('/cart')}
        onLogout={handleLogout}
      />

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
              currentUser ? (
                <CheckoutPage cartItems={cartItems} />
              ) : (
                <Navigate to="/login" state={{ from: location.pathname }} replace />
              )
            }
          />
          <Route path="/login" element={<LoginPage onAuthenticated={handleAuthenticated} />} />
          <Route path="/register" element={<RegisterPage onAuthenticated={handleAuthenticated} />} />
          <Route path="/refer-earn" element={<ReferEarnPage currentUser={currentUser} />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/pages/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/account" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer categories={categories} />
    </div>
  );
}
