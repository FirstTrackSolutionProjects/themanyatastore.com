import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Header from './components/shared/Header';
import Footer from './components/shared/Footer';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import { fetchCategories, fetchProducts } from './api';
import type { CartItem, Category, Product, User } from './types';

const getStoredUser = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export default function App() {
  const navigate = useNavigate();
  const [currentUser] = useState<User | null>(getStoredUser);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([fetchProducts(), fetchCategories()]).then(([p, c]) => {
      setProducts(p.status === 'fulfilled' && Array.isArray(p.value) ? p.value : []);
      setCategories(c.status === 'fulfilled' && Array.isArray(c.value) ? c.value : []);
      setLoading(false);
    });
  }, []);

  const addToCart = (product: Product) => {
    setCartItems((cur) => {
      const existing = cur.find((i) => i.product.id === product.id);
      if (existing) {
        return cur.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...cur, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCartItems((cur) => cur.filter((i) => i.product.id !== productId));
      return;
    }
    setCartItems((cur) =>
      cur.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
    );
  };

  const removeItem = (productId: number) =>
    setCartItems((cur) => cur.filter((i) => i.product.id !== productId));

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  // Banners: empty array (kyunki API abhi nahi hai, ya jo bhi ho)
  const banners: Array<{
    id: number | string;
    title: string;
    subtitle?: string | null;
    imageUrl: string;
    linkUrl?: string | null;
  }> = [];

  return (
    <div className="min-h-screen bg-cream">
      <Header
        currentUser={currentUser}
        categories={categories}
        cartCount={cartCount}
        onOpenCart={() => navigate('/cart')}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                categories={categories}
                products={products}
                banners={banners}
                onOpenShop={() => navigate('/shop')}
                onCategorySelect={(categoryId) => navigate(`/shop?category=${categoryId}`)}
                onAddToCart={addToCart}
              />
            }
          />
          <Route
            path="/shop"
            element={
              <ShopPage
                categories={categories}
                products={products}
                onAddToCart={addToCart}
                loading={loading}
              />
            }
          />
          <Route
            path="/product/:productId"
            element={
              <ProductDetailPage
                products={products}
                onAddToCart={addToCart}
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
          <Route path="/checkout" element={<CheckoutPage cartItems={cartItems} />} />
          <Route path="/pages/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}