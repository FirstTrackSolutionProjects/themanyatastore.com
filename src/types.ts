export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string | null;
    profileImageUrl?: string | null;
  }
  
  export interface Category {
    id: number;
    name: string;
  }
  
  export interface Product {
    id: number;
    name: string;
    price: number;
    regularPrice?: number | null;
    salePrice?: number | null;
    description?: string;
    imageUrl?: string | null;
    categoryId?: number | null;
    category?: Category | null;
  }
  
  export interface CartItem {
    product: Product;
    quantity: number;
  }