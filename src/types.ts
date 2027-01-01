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
}

export interface CartItem {
  product: Product;
  quantity: number;
}
