import React, { useState, useRef } from 'react';
import { useApp } from '../context';
import { Heart, ShoppingBag, Search, Menu, X, Globe, ChevronDown, User, LogOut, Package, Star, MessageCircle } from 'lucide-react';

// ============= TOAST NOTIFICATIONS =============
export function Toasts() {
  const { notifications, removeNotification, lang } = useApp();
  return (
    <div className={`fixed top-4 ${lang === 'ar' ? 'left-4' : 'right-4'} z-[100] flex flex-col gap-2`}>
      {notifications.map(n => (
        <div key={n.id} onClick={() => removeNotification(n.id)}
          className={`toast-enter cursor-pointer px-5 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 min-w-[280px]
            ${n.type === 'success' ? 'bg-emerald-500 text-white' : n.type === 'error' ? 'bg-red-500 text-white' : n.type === 'warning' ? 'bg-amber-500 text-white' : 'bg-charcoal text-white'}`}>
          <span className="text-lg">{n.type === 'success' ? '✓' : n.type === 'error' ? '✕' : n.type === 'warning' ? '⚠' : 'ℹ'}</span>
          {n.message[lang]}
        </div>
      ))}
    </div>
  );
}

// ============= HEADER =============
export function Header() {
  const { t, lang, setLang, currency, setCurrency, cartCount, wishlist, navigateTo, currentPage, isAdmin, isLoggedIn, logout, isRTL, userName } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [langMenu, setLangMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [adminModal, setAdminModal] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState(false);
  const logoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleLogoClick = () => {
    clearTimeout(logoTimer.current);
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);
    if (newCount >= 5) {
      setLogoClicks(0);
      setAdminModal(true);
      return;
    }
    logoTimer.current = setTimeout(() => setLogoClicks(0), 2000);
    if (currentPage !== 'home') navigateTo('home');
  };

  const handleAdminLogin = () => {
    if (adminPass === 'Veloure@2024' || adminPass === 'admin123') {
      localStorage.setItem('veloure-admin', 'true');
      setAdminModal(false);
      setAdminPass('');
      setAdminError(false);
      navigateTo('admin');
      window.location.reload();
    } else {
      setAdminError(true);
    }
  };

  const navItems = [
    { key: 'home', label: t('home') },
    { key: 'products', label: t('shop') },
    { key: 'wishlist', label: t('wishlist') },
    { key: 'contact', label: t('contact') },
  ];

  const currencies = [
    { code: 'SAR' as const, label: 'ر.س' },
    { code: 'USD' as const, label: '$' },
    { code: 'EUR' as const, label: '€' },
    { code: 'GBP' as const, label: '£' },
  ];

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-charcoal text-white text-xs py-2 text-center tracking-wide">
        <span className="animate-fadeIn">{lang === 'ar' ? '✨ شحن مجاني للطلبات فوق 500,000 ل.س | استخدم كود VELOURE20 لخصم 20%' : '✨ Free shipping on orders over 500,000 SYP | Use code VELOURE20 for 20% off'}</span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 glass-effect border-b border-cream-dark/50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Mobile Menu Button */}
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 hover:bg-cream rounded-lg transition-colors">
              <Menu size={22} className="text-charcoal" />
            </button>

            {/* Logo */}
            <div className="flex-1 lg:flex-none flex justify-center lg:justify-start">
              <button onClick={handleLogoClick} className="select-none" aria-label="Velouré">
                <h1 className="font-heading text-2xl lg:text-3xl font-bold tracking-wider text-gradient-gold select-none">
                  Velouré
                </h1>
              </button>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8 flex-1 justify-center">
              {navItems.map(item => (
                <button key={item.key} onClick={() => navigateTo(item.key)}
                  className={`text-sm font-medium tracking-wide transition-colors relative py-1 ${currentPage === item.key ? 'text-gold' : 'text-charcoal hover:text-gold'}`}>
                  {item.label}
                  {currentPage === item.key && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-full" />}
                </button>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 lg:gap-4">
              {/* Search */}
              <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 hover:bg-cream rounded-lg transition-colors">
                <Search size={20} className="text-charcoal" />
              </button>

              {/* Language/Currency */}
              <div className="hidden lg:flex items-center gap-2">
                <div className="relative">
                  <button onClick={() => setLangMenu(!langMenu)} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-charcoal hover:text-gold rounded-lg transition-colors">
                    <Globe size={16} />
                    <span className="uppercase">{lang}</span>
                    <ChevronDown size={12} />
                  </button>
                  {langMenu && (
                    <div className="absolute top-full mt-1 bg-white rounded-xl shadow-xl border border-cream-dark p-2 min-w-[140px] animate-scaleIn z-50">
                      <button onClick={() => { setLang(lang === 'ar' ? 'en' : 'ar'); setLangMenu(false); }}
                        className="w-full text-right px-3 py-2 text-sm hover:bg-cream rounded-lg transition-colors">
                        {lang === 'ar' ? 'English' : 'العربية'}
                      </button>
                      <hr className="my-1 border-cream-dark" />
                      {currencies.map(c => (
                        <button key={c.code} onClick={() => { setCurrency(c.code); setLangMenu(false); }}
                          className={`w-full text-right px-3 py-2 text-sm hover:bg-cream rounded-lg transition-colors ${currency.code === c.code ? 'text-gold font-medium' : ''}`}>
                          {c.code} ({c.label})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Wishlist */}
              <button onClick={() => navigateTo('wishlist')} className="p-2 hover:bg-cream rounded-lg transition-colors relative">
                <Heart size={20} className={`${currentPage === 'wishlist' ? 'text-gold fill-gold' : 'text-charcoal'}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-white text-[10px] rounded-full flex items-center justify-center font-bold">{wishlist.length}</span>
                )}
              </button>

              {/* Cart */}
              <button onClick={() => navigateTo('cart')} className="p-2 hover:bg-cream rounded-lg transition-colors relative">
                <ShoppingBag size={20} className={`${currentPage === 'cart' ? 'text-gold' : 'text-charcoal'}`} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-white text-[10px] rounded-full flex items-center justify-center font-bold">{cartCount}</span>
                )}
              </button>

              {/* User */}
              <div className="relative">
                <button onClick={() => setUserMenu(!userMenu)} className="p-2 hover:bg-cream rounded-lg transition-colors">
                  <User size={20} className="text-charcoal" />
                </button>
                {userMenu && (
                  <div className="absolute top-full mt-1 bg-white rounded-xl shadow-xl border border-cream-dark p-2 min-w-[180px] animate-scaleIn z-50">
                    {isLoggedIn ? (
                      <>
                        <div className="px-3 py-2 text-sm font-medium text-charcoal border-b border-cream-dark mb-1">{userName || 'User'}</div>
                        <button onClick={() => { navigateTo('orders'); setUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-cream rounded-lg transition-colors">
                          <Package size={16} /> {t('trackOrder')}
                        </button>
                        <button onClick={() => { logout(); setUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <LogOut size={16} /> {t('logout')}
                        </button>
                      </>
                    ) : (
                      <button onClick={() => { navigateTo('auth'); setUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-cream rounded-lg transition-colors">
                        <User size={16} /> {t('login')}
                      </button>
                    )}
                    {isAdmin && (
                      <button onClick={() => { navigateTo('admin'); setUserMenu(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gold hover:bg-cream rounded-lg transition-colors border-t border-cream-dark mt-1">
                        <Star size={16} /> {t('admin')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-cream-dark bg-white animate-fadeInDown">
            <div className="max-w-2xl mx-auto px-4 py-4">
              <div className="relative">
                <Search size={18} className="absolute top-1/2 -translate-y-1/2 start-4 text-gray-400" />
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('search')} autoFocus
                  onKeyDown={e => { if (e.key === 'Enter' && searchQuery.trim()) { navigateTo('products', { search: searchQuery }); setSearchOpen(false); setSearchQuery(''); } }}
                  className="w-full ps-11 pe-4 py-3 bg-cream/50 rounded-xl border border-cream-dark focus:border-gold text-sm" />
                <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="absolute top-1/2 -translate-y-1/2 end-3">
                  <X size={18} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className={`absolute top-0 ${isRTL ? 'right-0' : 'left-0'} w-[300px] h-full bg-ivory shadow-2xl animate-slideInRight overflow-y-auto`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-heading text-2xl font-bold text-gradient-gold">Velouré</h2>
                <button onClick={() => setMobileOpen(false)} className="p-2"><X size={24} /></button>
              </div>
              <nav className="space-y-1">
                {navItems.map(item => (
                  <button key={item.key} onClick={() => { navigateTo(item.key); setMobileOpen(false); }}
                    className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium transition-colors ${currentPage === item.key ? 'bg-gold/10 text-gold' : 'hover:bg-cream'}`}>
                    {item.label}
                  </button>
                ))}
                <hr className="my-3 border-cream-dark" />
                <button onClick={() => { navigateTo('orders'); setMobileOpen(false); }}
                  className="w-full text-start px-4 py-3 rounded-xl text-sm font-medium hover:bg-cream flex items-center gap-3">
                  <Package size={18} /> {t('trackOrder')}
                </button>
                <button onClick={() => { navigateTo('faq'); setMobileOpen(false); }}
                  className="w-full text-start px-4 py-3 rounded-xl text-sm font-medium hover:bg-cream flex items-center gap-3">
                  <MessageCircle size={18} /> {t('faq')}
                </button>
              </nav>
              <hr className="my-4 border-cream-dark" />
              {/* Mobile Lang/Currency */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button onClick={() => setLang('ar')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${lang === 'ar' ? 'bg-gold text-white' : 'bg-cream'}`}>العربية</button>
                  <button onClick={() => setLang('en')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${lang === 'en' ? 'bg-gold text-white' : 'bg-cream'}`}>English</button>
                </div>
                <div className="flex gap-2">
                  {currencies.map(c => (
                    <button key={c.code} onClick={() => setCurrency(c.code)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${currency.code === c.code ? 'bg-charcoal text-white' : 'bg-cream'}`}>
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                {isLoggedIn ? (
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full py-3 bg-charcoal text-white rounded-xl text-sm font-medium">
                    {t('logout')}
                  </button>
                ) : (
                  <button onClick={() => { navigateTo('auth'); setMobileOpen(false); }} className="w-full py-3 bg-charcoal text-white rounded-xl text-sm font-medium">
                    {t('login')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      {adminModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 animate-scaleIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star size={28} className="text-gold" />
              </div>
              <h3 className="font-heading text-xl font-bold text-charcoal">Admin Access</h3>
              <p className="text-sm text-gray-500 mt-1">Enter admin password</p>
            </div>
            <input type="password" value={adminPass} onChange={e => { setAdminPass(e.target.value); setAdminError(false); }}
              onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
              placeholder="Password" className={`w-full px-4 py-3 rounded-xl border ${adminError ? 'border-red-500' : 'border-cream-dark'} bg-cream/30 text-sm mb-4`}
              autoFocus />
            {adminError && <p className="text-red-500 text-xs mb-3 text-center">Incorrect password</p>}
            <div className="flex gap-3">
              <button onClick={() => { setAdminModal(false); setAdminPass(''); }} className="flex-1 py-3 border border-cream-dark rounded-xl text-sm font-medium hover:bg-cream transition-colors">
                {t('cancel')}
              </button>
              <button onClick={handleAdminLogin} className="flex-1 py-3 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">
                {t('login')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ============= FOOTER =============
export function Footer() {
  const { t, lang, navigateTo } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setEmail(''); alert(lang === 'ar' ? 'شكراً لاشتراكك!' : 'Thanks for subscribing!'); }
  };

  return (
    <footer className="bg-charcoal text-white">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="font-heading text-2xl lg:text-3xl font-bold mb-2">{t('newsletter')}</h3>
              <p className="text-white/60 text-sm">{t('newsletterText')}</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-3">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')} required
                className="flex-1 px-5 py-3 bg-white/10 rounded-xl border border-white/20 text-sm placeholder-white/40 focus:border-gold" />
              <button type="submit" className="px-8 py-3 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors whitespace-nowrap">
                {t('subscribe')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-heading text-lg font-bold text-gradient-gold mb-4">Velouré</h4>
            <p className="text-white/50 text-sm leading-relaxed">{lang === 'ar' ? 'علامة فاخرة متخصصة في اللانجري والأزياء النسائية الجريئة. دمشق، سوريا.' : 'Luxury brand specializing in lingerie and bold women\'s fashion. Damascus, Syria.'}</p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold transition-colors text-sm">IG</a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold transition-colors text-sm">TT</a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold transition-colors text-sm">TW</a>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-sm mb-4">{t('shop')}</h4>
            <ul className="space-y-2">
              <li><button onClick={() => navigateTo('products')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('allProducts')}</button></li>
              <li><button onClick={() => navigateTo('products', { category: 'new' })} className="text-white/50 text-sm hover:text-gold transition-colors">{t('newArrivals')}</button></li>
              <li><button onClick={() => navigateTo('products', { filter: 'bestseller' })} className="text-white/50 text-sm hover:text-gold transition-colors">{t('bestSellers')}</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-sm mb-4">{t('customerService')}</h4>
            <ul className="space-y-2">
              <li><button onClick={() => navigateTo('contact')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('contactUs')}</button></li>
              <li><button onClick={() => navigateTo('faq')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('faq')}</button></li>
              <li><button onClick={() => navigateTo('orders')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('trackOrder')}</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-sm mb-4">{lang === 'ar' ? 'القانونية' : 'Legal'}</h4>
            <ul className="space-y-2">
              <li><button onClick={() => navigateTo('privacy')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('privacyPolicy')}</button></li>
              <li><button onClick={() => navigateTo('shipping')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('shippingReturns')}</button></li>
              <li><button onClick={() => navigateTo('privacy')} className="text-white/50 text-sm hover:text-gold transition-colors">{t('termsConditions')}</button></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-xs">© 2024 Velouré. {t('rights')}.</p>
            <div className="flex gap-4 text-white/40 text-xs">
              <span>شام كاش</span><span>Visa</span><span>Mastercard</span><span>نقداً</span>
            </div>
        </div>
      </div>
    </footer>
  );
}

// ============= MOBILE BOTTOM NAV =============
export function MobileNav() {
  const { navigateTo, currentPage, cartCount, wishlist, t } = useApp();
  const items = [
    { key: 'home', label: t('home'), icon: '🏠' },
    { key: 'products', label: t('shop'), icon: '🛍️' },
    { key: 'cart', label: t('cart'), icon: '🛒', badge: cartCount },
    { key: 'wishlist', label: t('wishlist'), icon: '♡', badge: wishlist.length },
    { key: 'auth', label: t('account'), icon: '👤' },
  ];
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-effect border-t border-cream-dark/50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {items.map(item => (
          <button key={item.key} onClick={() => navigateTo(item.key)}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${currentPage === item.key ? 'text-gold' : 'text-gray-500'}`}>
            <span className="text-lg">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
            {item.badge ? <span className="absolute -top-0.5 right-1 w-4 h-4 bg-gold text-white text-[9px] rounded-full flex items-center justify-center font-bold">{item.badge}</span> : null}
          </button>
        ))}
      </div>
    </nav>
  );
}
