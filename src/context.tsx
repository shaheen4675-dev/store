import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { Product, CartItem, Order, Language, Currency, CurrencyInfo, DiscountCode, Notification, CustomerInfo } from './types';
import { sampleProducts, categories, currencies, sampleDiscountCodes, translations } from './data';
import { saveData, loadData } from './utils/storage';

interface AppContextType {
  lang: Language;
  setLang: (l: Language) => void;
  currency: CurrencyInfo;
  setCurrency: (c: Currency) => void;
  t: (key: string) => string;
  isRTL: boolean;
  formatPrice: (price: number) => string;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  getCategories: () => typeof categories;
  cart: CartItem[];
  addToCart: (product: Product, size: string, color: string, qty?: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateCartQty: (productId: string, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => boolean;
  adminLogin: (password: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, password: string) => boolean;
  userName: string;
  orders: Order[];
  placeOrder: (customer: CustomerInfo, discountCode?: string, notes?: string) => Order;
  recentlyViewed: string[];
  addRecentlyViewed: (productId: string) => void;
  applyDiscount: (code: string) => { valid: boolean; discount: number; code?: DiscountCode };
  notifications: Notification[];
  addNotification: (type: Notification['type'], message: { ar: string; en: string }) => void;
  removeNotification: (id: string) => void;
  currentPage: string;
  navigateTo: (page: string, data?: any) => void;
  pageData: any;
  dataLoaded: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // ====== State (initialized with defaults) ======
  const [products, setProductsState] = useState<Product[]>(sampleProducts);
  const [cart, setCartState] = useState<CartItem[]>([]);
  const [wishlist, setWishlistState] = useState<string[]>([]);
  const [orders, setOrdersState] = useState<Order[]>([]);
  const [recentlyViewed, setRecentlyViewedState] = useState<string[]>([]);

  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('veloure-lang') as Language) || 'ar';
  });
  const [currency, setCurrencyState] = useState<CurrencyInfo>(() => {
    const saved = localStorage.getItem('veloure-currency') as Currency;
    return currencies.find(c => c.code === (saved || 'SAR')) || currencies[0];
  });
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('veloure-user'));
  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem('veloure-admin'));
  const [userName, setUserName] = useState(() => localStorage.getItem('veloure-username') || '');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentPage, setCurrentPage] = useState('home');
  const [pageData, setPageData] = useState<any>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  // 🔑 KEY FIX: this ref prevents saving until DB data is fully loaded
  const readyToSave = useRef(false);

  const isRTL = lang === 'ar';

  // ====== Load ALL data from IndexedDB on first mount ======
  // This runs BEFORE any save effects, preventing the race condition
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const [savedProducts, savedCart, savedWishlist, savedOrders, savedRecent] = await Promise.all([
          loadData<Product[]>('veloure-products'),
          loadData<CartItem[]>('veloure-cart'),
          loadData<string[]>('veloure-wishlist'),
          loadData<Order[]>('veloure-orders'),
          loadData<string[]>('veloure-recent'),
        ]);

        if (cancelled) return;

        // Only update if DB has actual data
        if (savedProducts && savedProducts.length > 0) setProductsState(savedProducts);
        if (savedCart) setCartState(savedCart);
        if (savedWishlist) setWishlistState(savedWishlist);
        if (savedOrders) setOrdersState(savedOrders);
        if (savedRecent) setRecentlyViewedState(savedRecent);
      } catch (e) {
        console.error('Bootstrap load error:', e);
      } finally {
        // NOW we're ready to save - all DB data has been loaded
        readyToSave.current = true;
        setDataLoaded(true);
      }
    }

    bootstrap();
    return () => { cancelled = true; };
  }, []);

  // ====== Persist effects - guarded by readyToSave ======
  useEffect(() => { if (readyToSave.current) saveData('veloure-products', products); }, [products]);
  useEffect(() => { if (readyToSave.current) saveData('veloure-cart', cart); }, [cart]);
  useEffect(() => { if (readyToSave.current) saveData('veloure-wishlist', wishlist); }, [wishlist]);
  useEffect(() => { if (readyToSave.current) saveData('veloure-orders', orders); }, [orders]);
  useEffect(() => { if (readyToSave.current) saveData('veloure-recent', recentlyViewed); }, [recentlyViewed]);

  // ====== Helpers ======
  const setLang = useCallback((l: Language) => {
    setLangState(l);
    localStorage.setItem('veloure-lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    const ci = currencies.find(cur => cur.code === c) || currencies[0];
    setCurrencyState(ci);
    localStorage.setItem('veloure-currency', c);
  }, []);

  const t = useCallback((key: string): string => {
    return (translations[lang] as any)[key] || key;
  }, [lang]);

  const formatPrice = useCallback((price: number): string => {
    const converted = price * currency.rate;
    const formatted = converted.toFixed(currency.code === 'SAR' ? 0 : 2);
    return isRTL ? `${formatted} ${currency.symbol}` : `${currency.symbol}${formatted}`;
  }, [currency, isRTL]);

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addNotification = useCallback((type: Notification['type'], message: { ar: string; en: string }) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  }, []);

  // ====== Cart ======
  const addToCart = useCallback((product: Product, size: string, color: string, qty = 1) => {
    setCartState(prev => {
      const existing = prev.find(i => i.product.id === product.id && i.size === size && i.color === color);
      if (existing) {
        return prev.map(i => i.product.id === product.id && i.size === size && i.color === color
          ? { ...i, quantity: i.quantity + qty } : i);
      }
      return [...prev, { product, quantity: qty, size, color }];
    });
    addNotification('success', { ar: 'تمت الإضافة للسلة', en: 'Added to cart' });
  }, [addNotification]);

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCartState(prev => prev.filter(i => !(i.product.id === productId && i.size === size && i.color === color)));
  }, []);

  const updateCartQty = useCallback((productId: string, size: string, color: string, qty: number) => {
    if (qty <= 0) { removeFromCart(productId, size, color); return; }
    setCartState(prev => prev.map(i => i.product.id === productId && i.size === size && i.color === color
      ? { ...i, quantity: qty } : i));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCartState([]), []);

  // ====== Wishlist ======
  const toggleWishlist = useCallback((productId: string) => {
    setWishlistState(prev => {
      if (prev.includes(productId)) {
        addNotification('info', { ar: 'تمت الإزالة من المفضلة', en: 'Removed from wishlist' });
        return prev.filter(id => id !== productId);
      }
      addNotification('success', { ar: 'تمت الإضافة للمفضلة', en: 'Added to wishlist' });
      return [...prev, productId];
    });
  }, [addNotification]);

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  // ====== Auth ======
  const login = useCallback((email: string, password: string): boolean => {
    const users = JSON.parse(localStorage.getItem('veloure-users') || '[]');
    const user = users.find((u: any) => u.email === email && u.password === btoa(password));
    if (user) {
      setIsLoggedIn(true);
      setUserName(user.name);
      localStorage.setItem('veloure-user', email);
      localStorage.setItem('veloure-username', user.name);
      addNotification('success', { ar: 'تم تسجيل الدخول بنجاح', en: 'Login successful' });
      return true;
    }
    addNotification('error', { ar: 'بيانات الدخول غير صحيحة', en: 'Invalid credentials' });
    return false;
  }, [addNotification]);

  const adminLogin = useCallback((password: string): boolean => {
    if (password === 'Veloure@2024' || password === 'admin123') {
      setIsAdmin(true);
      localStorage.setItem('veloure-admin', 'true');
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUserName('');
    localStorage.removeItem('veloure-user');
    localStorage.removeItem('veloure-admin');
    localStorage.removeItem('veloure-username');
  }, []);

  const register = useCallback((name: string, email: string, password: string): boolean => {
    const users = JSON.parse(localStorage.getItem('veloure-users') || '[]');
    if (users.find((u: any) => u.email === email)) {
      addNotification('error', { ar: 'البريد الإلكتروني مسجل مسبقاً', en: 'Email already registered' });
      return false;
    }
    users.push({ name, email, password: btoa(password), createdAt: new Date().toISOString() });
    localStorage.setItem('veloure-users', JSON.stringify(users));
    setIsLoggedIn(true);
    setUserName(name);
    localStorage.setItem('veloure-user', email);
    localStorage.setItem('veloure-username', name);
    addNotification('success', { ar: 'تم إنشاء الحساب بنجاح', en: 'Account created successfully' });
    return true;
  }, [addNotification]);

  // ====== Orders ======
  const placeOrder = useCallback((customer: CustomerInfo, discountCode?: string, notes?: string): Order => {
    const discount = discountCode ? applyDiscount(discountCode) : { discount: 0 };
    const subtotal = cartTotal;
    const shippingCost = subtotal >= 500 ? 0 : 50;
    const total = subtotal + shippingCost - discount.discount;
    const order: Order = {
      id: 'VLR-' + Date.now().toString(36).toUpperCase(),
      items: [...cart],
      customer,
      status: 'pending',
      total: Math.max(total, 0),
      subtotal,
      shipping: shippingCost,
      discount: discount.discount,
      discountCode,
      createdAt: new Date().toISOString(),
      notes,
    };
    setOrdersState(prev => [order, ...prev]);
    setCartState([]);
    addNotification('success', { ar: `تم تأكيد طلبك ${order.id}`, en: `Order confirmed ${order.id}` });
    return order;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartTotal, cart, addNotification]);

  // ====== Recently Viewed ======
  const addRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewedState(prev => {
      const filtered = prev.filter(id => id !== productId);
      return [productId, ...filtered].slice(0, 10);
    });
  }, []);

  // ====== Discount ======
  const applyDiscount = useCallback((code: string): { valid: boolean; discount: number; code?: DiscountCode } => {
    const discountCodes = JSON.parse(localStorage.getItem('veloure-discounts') || 'null') || sampleDiscountCodes;
    const found = discountCodes.find((d: DiscountCode) => d.code.toUpperCase() === code.toUpperCase() && d.active);
    if (!found) return { valid: false, discount: 0 };
    if (found.expiresAt && new Date(found.expiresAt) < new Date()) return { valid: false, discount: 0 };
    if (found.maxUses && found.usedCount >= found.maxUses) return { valid: false, discount: 0 };
    if (found.minOrder && cartTotal < found.minOrder) return { valid: false, discount: 0 };
    const discount = found.type === 'percentage' ? (cartTotal * found.value / 100) : found.value;
    return { valid: true, discount, code: found };
  }, [cartTotal]);

  // ====== Navigation ======
  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const navigateTo = useCallback((page: string, data?: any) => {
    setCurrentPage(page);
    setPageData(data || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const getCategories = () => categories;

  const value: AppContextType = {
    lang, setLang, currency, setCurrency, t, isRTL, formatPrice,
    products, setProducts: setProductsState, getCategories,
    cart, addToCart, removeFromCart, updateCartQty, clearCart, cartTotal, cartCount,
    wishlist, toggleWishlist, isInWishlist,
    isLoggedIn, isAdmin, login, adminLogin, logout, register, userName,
    orders, placeOrder,
    recentlyViewed, addRecentlyViewed,
    applyDiscount,
    notifications, addNotification, removeNotification,
    currentPage, navigateTo, pageData,
    dataLoaded,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
