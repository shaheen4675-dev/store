import { useState } from 'react';
import { useApp } from '../context';
import { ProductCard } from './Home';
import { Package, Mail, Phone, MapPin, Clock, ChevronDown, ChevronUp } from 'lucide-react';

// ============= WISHLIST PAGE =============
export function WishlistPage() {
  const { products, wishlist, t, navigateTo } = useApp();
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  if (wishlistProducts.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">♡</div>
      <h2 className="font-heading text-2xl font-bold text-charcoal mb-3">{t('emptyWishlist')}</h2>
      <button onClick={() => navigateTo('products')} className="mt-6 px-8 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('continueShopping')}</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-8">{t('yourWishlist')} ({wishlistProducts.length})</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {wishlistProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= ORDER TRACKING PAGE =============
export function OrdersPage() {
  const { orders, formatPrice, t, lang } = useApp();
  const [trackingId, setTrackingId] = useState('');
  const [searchResult, setSearchResult] = useState<typeof orders[0] | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = () => {
    const order = orders.find(o => o.id === trackingId.toUpperCase());
    if (order) { setSearchResult(order); setNotFound(false); }
    else { setSearchResult(null); setNotFound(true); }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-8">{t('orderTracking')}</h1>

      {/* Search */}
      <div className="flex gap-3 mb-8">
        <input type="text" value={trackingId} onChange={e => setTrackingId(e.target.value.toUpperCase())}
          placeholder={t('enterOrderNumber')} className="flex-1 px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm"
          onKeyDown={e => e.key === 'Enter' && handleTrack()} />
        <button onClick={handleTrack} className="px-6 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('track')}</button>
      </div>

      {notFound && (
        <div className="text-center py-8 text-gray-500">
          <Package size={48} className="mx-auto mb-3 text-gray-300" />
          <p>{lang === 'ar' ? 'لم يتم العثور على الطلب' : 'Order not found'}</p>
        </div>
      )}

      {searchResult && (
        <div className="bg-white rounded-2xl border border-cream-dark/50 p-6 animate-fadeInUp">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-medium text-charcoal">{searchResult.id}</h3>
              <p className="text-xs text-gray-500">{new Date(searchResult.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[searchResult.status]}`}>{t(searchResult.status)}</span>
          </div>

          {/* Status Progress */}
          <div className="flex items-center gap-1 mb-6">
            {statusSteps.map((step, i) => {
              const currentIndex = statusSteps.indexOf(searchResult.status);
              const isActive = i <= currentIndex && currentIndex !== statusSteps.indexOf('cancelled');
              return (
                <div key={step} className="flex-1 flex flex-col items-center gap-1">
                  <div className={`h-1.5 w-full rounded-full ${isActive ? 'bg-gold' : 'bg-cream-dark'}`} />
                  <span className={`text-[10px] ${isActive ? 'text-gold font-medium' : 'text-gray-400'}`}>{t(step)}</span>
                </div>
              );
            })}
          </div>

          {/* Order Items */}
          <div className="space-y-3 border-t border-cream-dark pt-4">
            {searchResult.items.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <img src={item.product.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1"><p className="text-sm">{item.product.name[lang]}</p><p className="text-xs text-gray-500">×{item.quantity}</p></div>
                <span className="text-sm font-medium">{formatPrice(item.product.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 pt-4 border-t border-cream-dark">
            <span className="font-bold">{t('total')}</span>
            <span className="font-bold text-gold">{formatPrice(searchResult.total)}</span>
          </div>
        </div>
      )}

      {/* All Orders */}
      {orders.length > 0 && (
        <div className="mt-12">
          <h2 className="font-heading text-xl font-bold text-charcoal mb-4">{lang === 'ar' ? 'طلباتك' : 'Your Orders'}</h2>
          <div className="space-y-3">
            {orders.slice(0, 10).map(order => (
              <button key={order.id} onClick={() => { setTrackingId(order.id); setSearchResult(order); setNotFound(false); }}
                className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-cream-dark/50 hover:border-gold/30 transition-colors text-start">
                <div>
                  <p className="text-sm font-medium">{order.id}</p>
                  <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${statusColors[order.status]}`}>{t(order.status)}</span>
                  <span className="text-sm font-bold">{formatPrice(order.total)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= AUTH PAGE =============
export function AuthPage() {
  const { t, lang, login, register, isLoggedIn, navigateTo } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const updateForm = (field: string, value: string) => { setForm(prev => ({ ...prev, [field]: value })); setError(''); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      if (!login(form.email, form.password)) setError(lang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials');
      else navigateTo('home');
    } else {
      if (form.password !== form.confirmPassword) { setError(lang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match'); return; }
      if (form.password.length < 6) { setError(lang === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters'); return; }
      if (register(form.name, form.email, form.password)) navigateTo('home');
    }
  };

  if (isLoggedIn) {
    navigateTo('home');
    return null;
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
      <div className="text-center mb-8">
        <h1 className="font-heading text-3xl font-bold text-charcoal mb-2">{isLogin ? t('welcomeBack') : t('createAccount')}</h1>
        <div className="w-16 h-0.5 bg-gold mx-auto" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">{t('name')}</label>
            <input type="text" value={form.name} onChange={e => updateForm('name', e.target.value)} required
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">{t('email')}</label>
          <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} required
            className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">{t('password')}</label>
          <input type="password" value={form.password} onChange={e => updateForm('password', e.target.value)} required
            className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
        </div>
        {!isLogin && (
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">{t('confirmPassword')}</label>
            <input type="password" value={form.confirmPassword} onChange={e => updateForm('confirmPassword', e.target.value)} required
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
          </div>
        )}
        {error && <p className="text-red-500 text-xs text-center">{error}</p>}
        <button type="submit" className="w-full py-3.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold transition-colors">
          {isLogin ? t('login') : t('register')}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        {isLogin ? t('noAccount') : t('hasAccount')}{' '}
        <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-gold font-medium hover:underline">
          {isLogin ? t('register') : t('login')}
        </button>
      </p>
      <div className="h-20 lg:h-0" />
    </div>
  );
}

// ============= CONTACT PAGE =============
export function ContactPage() {
  const { t, lang } = useApp();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <div className="text-center mb-12">
        <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-3">{t('contactUs')}</h1>
        <p className="text-gray-500">{t('contactText')}</p>
        <div className="w-16 h-0.5 bg-gold mx-auto mt-4" />
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <form onSubmit={handleSubmit} className="space-y-4">
          {['name', 'email', 'subject'].map(field => (
            <div key={field}>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t(field === 'subject' ? 'name' : field)}</label>
              <input type={field === 'email' ? 'email' : 'text'} value={(form as any)[field]}
                onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">{t('message')}</label>
            <textarea value={form.message} onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))} required
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm h-32 resize-none" />
          </div>
          <button type="submit" className="w-full py-3.5 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">
            {sent ? '✓ ' + t('success') : t('send')}
          </button>
        </form>

        <div className="space-y-6">
          {[
            { icon: <MapPin size={20} />, title: t('ourAddress'), text: lang === 'ar' ? 'دمشق، سوريا' : 'Damascus, Syria' },
            { icon: <Phone size={20} />, title: t('phoneNumbers'), text: '+963 9XX XXX XXX' },
            { icon: <Mail size={20} />, title: t('emailUs'), text: 'hello@veloure.com' },
            { icon: <Clock size={20} />, title: t('workingHours'), text: lang === 'ar' ? 'السبت - الخميس: 10 ص - 8 م' : 'Sat - Thu: 10AM - 8PM' },
          ].map((item, i) => (
            <div key={i} className="flex gap-4 p-4 bg-cream/30 rounded-xl">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center text-gold flex-shrink-0">{item.icon}</div>
              <div><h4 className="text-sm font-medium text-charcoal">{item.title}</h4><p className="text-sm text-gray-500">{item.text}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= FAQ PAGE =============
export function FAQPage() {
  const { t, lang } = useApp();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    { q: lang === 'ar' ? 'كيف يمكنني تتبع طلبي؟' : 'How can I track my order?', a: lang === 'ar' ? 'يمكنك تتبع طلبك من خلال صفحة تتبع الطلبات باستخدام رقم الطلب الذي ستحصلين عليه بعد تأكيد الطلب.' : 'You can track your order through the order tracking page using the order number you receive after confirmation.' },
    { q: lang === 'ar' ? 'ما هي سياسة الاسترجاع؟' : 'What is the return policy?', a: lang === 'ar' ? 'يمكنك استرجاع المنتجات خلال 14 يوم من تاريخ الاستلام بشرط أن تكون في حالتها الأصلية.' : 'You can return products within 14 days of delivery, provided they are in their original condition.' },
    { q: lang === 'ar' ? 'كم تستغرق مدة التوصيل؟' : 'How long does delivery take?', a: lang === 'ar' ? 'التوصيل خلال 1-3 أيام عمل داخل دمشق، و2-5 أيام عمل لباقي المحافظات السورية.' : 'Delivery in 1-3 business days within Damascus, 2-5 business days for other Syrian provinces.' },
    { q: lang === 'ar' ? 'هل الشحن مجاني؟' : 'Is shipping free?', a: lang === 'ar' ? 'نعم، الشحن مجاني للطلبات التي تزيد عن 500,000 ليرة سورية.' : 'Yes, shipping is free for orders over 500,000 SYP.' },
    { q: lang === 'ar' ? 'ما هي طرق الدفع المتاحة؟' : 'What payment methods are available?', a: lang === 'ar' ? 'نقبل الدفع عند الاستلام، شام كاش، بطاقات الائتمان (فيزا، ماستركارد)، والتحويل البنكي.' : 'We accept cash on delivery, Sham Cash, credit cards (Visa, Mastercard), and bank transfer.' },
    { q: lang === 'ar' ? 'كيف أختار المقاس المناسب؟' : 'How do I choose the right size?', a: lang === 'ar' ? 'يمكنك الاطلاع على دليل المقاسات في صفحة كل منتج. إذا كنتِ غير متأكدة، تواصلي معنا وسنساعدك.' : 'You can check the size guide on each product page. If unsure, contact us and we\'ll help you.' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <div className="text-center mb-12">
        <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-3">{t('faq')}</h1>
        <div className="w-16 h-0.5 bg-gold mx-auto" />
      </div>
      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white rounded-xl border border-cream-dark/50 overflow-hidden">
            <button onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-start">
              <span className="text-sm font-medium text-charcoal">{faq.q}</span>
              {openIndex === i ? <ChevronUp size={18} className="text-gold flex-shrink-0" /> : <ChevronDown size={18} className="text-gray-400 flex-shrink-0" />}
            </button>
            {openIndex === i && (
              <div className="px-5 pb-5 animate-fadeIn">
                <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= PRIVACY PAGE =============
export function PrivacyPage() {
  const { t, lang } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-8">{t('privacyTitle')}</h1>
      <div className="prose prose-sm text-gray-600 leading-loose space-y-6">
        {(lang === 'ar' ? [
          { title: 'جمع المعلومات', text: 'نقوم بجمع المعلومات التي تقدمينها عند التسجيل أو تقديم طلب، بما في ذلك الاسم والبريد الإلكتروني ورقم الهاتف والعنوان.' },
          { title: 'استخدام المعلومات', text: 'نستخدم معلوماتك لمعالجة الطلبات وال تواصل معك وتحسين خدماتنا وإرسال العروض الترويجية.' },
          { title: 'حماية المعلومات', text: 'نستخدم أحدث تقنيات التشفير والأمان لحماية بياناتك الشخصية.' },
          { title: 'مشاركة المعلومات', text: 'لا نشارك معلوماتك الشخصية مع أطراف ثالثة إلا في حالات الضرورة القانونية.' },
          { title: 'ملفات تعريف الارتباط', text: 'نستخدم ملفات تعريف الارتباط لتحسين تجربة التصفح وتخصيص المحتوى.' },
          { title: 'حقوقك', text: 'يحق لك الوصول إلى بياناتك وتعديلها أو حذفها في أي وقت.' },
        ] : [
          { title: 'Information Collection', text: 'We collect information you provide when registering or placing an order, including name, email, phone number, and address.' },
          { title: 'Information Usage', text: 'We use your information to process orders, communicate with you, improve our services, and send promotional offers.' },
          { title: 'Information Protection', text: 'We use the latest encryption and security technologies to protect your personal data.' },
          { title: 'Information Sharing', text: 'We do not share your personal information with third parties except in legally required circumstances.' },
          { title: 'Cookies', text: 'We use cookies to improve browsing experience and personalize content.' },
          { title: 'Your Rights', text: 'You have the right to access, modify, or delete your data at any time.' },
        ]).map((section, i) => (
          <div key={i}>
            <h3 className="font-heading text-lg font-bold text-charcoal mb-2">{section.title}</h3>
            <p>{section.text}</p>
          </div>
        ))}
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= SHIPPING PAGE =============
export function ShippingPage() {
  const { t, lang } = useApp();

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-8">{t('shippingTitle')}</h1>

      <div className="space-y-8">
        <div>
          <h2 className="font-heading text-xl font-bold text-charcoal mb-4">{t('shippingPolicy')}</h2>
          <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
            {(lang === 'ar' ? [
              { title: 'دمشق وريف دمشق', text: 'التوصيل خلال 1-2 يوم عمل. الشحن مجاني للطلبات فوق 500,000 ل.س، و 10,000 ل.س للطلبات الأقل.' },
              { title: 'حلب وحمص وحماة', text: 'التوصيل خلال 2-3 أيام عمل بتكلفة 15,000 ل.س.' },
              { title: 'اللاذقية وطرطوس', text: 'التوصيل خلال 2-3 أيام عمل بتكلفة 15,000 ل.س.' },
              { title: 'المحافظات الأخرى', text: 'التوصيل خلال 3-5 أيام عمل بتكلفة 20,000 ل.س.' },
            ] : [
              { title: 'Damascus & Rif Dimashq', text: 'Delivery in 1-2 business days. Free shipping on orders over 500,000 SYP, 10,000 SYP for lower amounts.' },
              { title: 'Aleppo, Homs & Hama', text: 'Delivery in 2-3 business days for 15,000 SYP.' },
              { title: 'Latakia & Tartus', text: 'Delivery in 2-3 business days for 15,000 SYP.' },
              { title: 'Other Provinces', text: 'Delivery in 3-5 business days for 20,000 SYP.' },
            ]).map((item, i) => (
              <div key={i} className="p-4 bg-cream/30 rounded-xl">
                <h4 className="font-medium text-charcoal mb-1">{item.title}</h4>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-heading text-xl font-bold text-charcoal mb-4">{t('returnPolicy')}</h2>
          <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
            {(lang === 'ar' ? [
              'يمكنك استرجاع المنتجات خلال 14 يوم من تاريخ الاستلام.',
              'يجب أن تكون المنتجات في حالتها الأصلية مع جميع البطاقات والتغليف.',
              'لا يمكن استرجاع المنتجات المستخدمة أو المغسولة.',
              'سيتم استرداد المبلغ خلال 5-10 أيام عمل بعد استلام المنتج المرتجع.',
              'تحمل العميل تكلفة شحن الإرجاع.',
            ] : [
              'You can return products within 14 days of delivery.',
              'Products must be in their original condition with all tags and packaging.',
              'Used or washed products cannot be returned.',
              'Refunds are processed within 5-10 business days after receiving the returned product.',
              'Customer bears the return shipping cost.',
            ]).map((item, i) => (
              <p key={i} className="flex items-start gap-2"><span className="text-gold mt-1">✓</span>{item}</p>
            ))}
          </div>
        </div>
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}
