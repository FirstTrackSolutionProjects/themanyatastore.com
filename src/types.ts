export type UserRole = 'customer' | 'partner' | 'super_admin';
export type PartnerApprovalStatus = 'pending' | 'approved' | 'suspended';
export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export interface PartnerProfileSummary {
  id: number;
  businessName: string;
  approvalStatus: PartnerApprovalStatus;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  profileImageUrl?: string | null;
  referralCode?: string | null;
  rewardPoints?: number;
  partnerProfile?: PartnerProfileSummary | null;
}

export interface Category {
  id: number;
  name: string;
  slug?: string;
  imageUrl?: string | null;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProductPartner {
  id: number;
  name: string;
  email: string;
  businessName: string;
}

export interface Product {
  id: number;
  name: string;
  slug?: string;
  price: number;
  regularPrice?: number | null;
  salePrice?: number | null;
  stock?: number;
  description?: string;
  unit?: string | null;
  imageUrl?: string | null;
  isActive?: boolean;
  isFeatured?: boolean;
  categoryId?: number | null;
  category?: Category | null;
  partnerId?: number | null;
  partner?: ProductPartner | null;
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

export interface SiteSettings {
  siteName: string;
  announcementText: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  handlingFee?: number;
  defaultEtaMinutes?: number;
  supportEmail: string;
  supportPhone: string;
  hideNonGroceryCategories: boolean;
  maintenanceMode: boolean;
}

export interface OrderItemSummary {
  id: number;
  productId: number;
  productName: string;
  unit?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  partner?: { id: number; name: string } | null;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress: string;
  shippingCity?: string | null;
  shippingPincode?: string | null;
  customerPhone?: string | null;
  subtotal: number;
  deliveryFee: number;
  handlingFee?: number;
  defaultEtaMinutes?: number;
  total: number;
  createdAt: string;
  items: OrderItemSummary[];
  customer?: { id: number; name: string; email: string; phone?: string | null };
}

export interface PartnerTicket {
  id: number;
  partnerId: number;
  subject: string;
  category: 'product' | 'payout' | 'order' | 'technical' | 'other';
  priority: 'low' | 'medium' | 'high';
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  adminReply?: string | null;
  createdAt: string;
  partner?: {
    id: number;
    name: string;
    email: string;
    partnerProfile?: { businessName: string } | null;
  };
}

export interface ServiceZoneCheck {
  serviceable: boolean;
  pincode: string;
  areaName?: string;
  city?: string;
  etaMinutes?: number;
  message: string;
}

export interface SavedAddress {
  id: number;
  label: string;
  line1: string;
  landmark?: string | null;
  city: string;
  pincode: string;
  phone?: string | null;
  isDefault: boolean;
}

export interface PromoCoupon {
  id: number;
  code: string;
  description?: string | null;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  isActive?: boolean;
}
