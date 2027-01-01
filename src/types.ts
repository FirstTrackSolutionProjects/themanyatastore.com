export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  profileImageUrl?: string | null;
  referralCode?: string | null;
}

export interface Category {
  id: number;
  name: string;
  imageUrl?: string | null;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  regularPrice?: number | null;
  salePrice?: number | null;
  description?: string;
  unit?: string | null;
  imageUrl?: string | null;
  categoryId?: number | null;
  category?: Category | null;
  brand?: string;
  highlights?: string[];
  specifications?: Record<string, string>;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
