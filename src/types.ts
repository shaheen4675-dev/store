export interface Product {
  id: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  comparePrice?: number;
  images: string[];
  category: string;
  sizes: string[];
  colors: ProductColor[];
  material: { ar: string; en: string };
  stock: number;
  status: 'available' | 'out_of_stock' | 'coming_soon';
  featured: boolean;
  bestseller: boolean;
  tags: string[];
  createdAt: string;
}

export interface ProductColor {
  name: { ar: string; en: string };
  hex: string;
}

export interface Category {
  id: string;
  name: { ar: string; en: string };
  image: string;
  description: { ar: string; en: string };
  slug: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customer: CustomerInfo;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  subtotal: number;
  shipping: number;
  discount: number;
  discountCode?: string;
  createdAt: string;
  trackingNumber?: string;
  notes?: string;
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder?: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
}

export interface AdminStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  monthlyRevenue: number[];
  dailyOrders: number[];
  topProducts: { id: string; name: string; sold: number; revenue: number }[];
  conversionRate: number;
  averageOrderValue: number;
}

export type Language = 'ar' | 'en';
export type Currency = 'SYP' | 'SAR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  rate: number;
  name: { ar: string; en: string };
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: { ar: string; en: string };
}

export type Page = 'home' | 'products' | 'product' | 'category' | 'cart' | 'checkout' | 'wishlist' | 'orders' | 'auth' | 'contact' | 'faq' | 'privacy' | 'shipping' | 'admin';
