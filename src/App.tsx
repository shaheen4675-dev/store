import { AppProvider, useApp } from './context';
import { Header, Footer, MobileNav, Toasts } from './components/Layout';
import HomePage from './pages/Home';
import ProductsPage from './pages/Products';
import ProductDetailPage from './pages/ProductDetail';
import { CartPage, CheckoutPage } from './pages/CartCheckout';
import { WishlistPage, OrdersPage, AuthPage, ContactPage, FAQPage, PrivacyPage, ShippingPage } from './pages/Pages';
import AdminPanel from './admin/AdminPanel';

function AppContent() {
  const { currentPage, isAdmin, dataLoaded } = useApp();

  // Show minimal loader until IndexedDB data is loaded
  // This prevents flash of default data before saved data loads
  if (!dataLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <div className="text-center">
          <h1 className="font-heading text-3xl font-bold text-gradient-gold mb-3">Velouré</h1>
          <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  // Admin panel has its own layout
  if (currentPage === 'admin' && isAdmin) {
    return <AdminPanel />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Toasts />
      <Header />
      <main className="flex-1">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'products' && <ProductsPage />}
        {currentPage === 'product' && <ProductDetailPage />}
        {currentPage === 'cart' && <CartPage />}
        {currentPage === 'checkout' && <CheckoutPage />}
        {currentPage === 'wishlist' && <WishlistPage />}
        {currentPage === 'orders' && <OrdersPage />}
        {currentPage === 'auth' && <AuthPage />}
        {currentPage === 'contact' && <ContactPage />}
        {currentPage === 'faq' && <FAQPage />}
        {currentPage === 'privacy' && <PrivacyPage />}
        {currentPage === 'shipping' && <ShippingPage />}
        {currentPage === 'admin' && !isAdmin && <HomePage />}
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
