import { useState, useEffect } from 'react';
import { useApp } from '../context';
import { ArrowRight, Heart, ShoppingBag, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { categories } from '../data';

// ============= PRODUCT CARD =============
export function ProductCard({ product, index = 0 }: { product: any; index?: number }) {
  const { navigateTo, formatPrice, toggleWishlist, isInWishlist, addToCart, t, lang } = useApp();
  const [imgLoaded, setImgLoaded] = useState(false);
  const isWished = isInWishlist(product.id);
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  return (
    <div className="product-card group animate-fadeInUp opacity-0" style={{ animationDelay: `${index * 0.08}s`, animationFillMode: 'forwards' }}>
      <div className="relative overflow-hidden rounded-2xl bg-cream/50 aspect-[3/4] mb-3">
        {/* Image */}
        <button onClick={() => navigateTo('product', { id: product.id })} className="w-full h-full block">
          {!imgLoaded && <div className="absolute inset-0 skeleton rounded-2xl" />}
          <img src={product.images[0]} alt={product.name[lang]}
            onLoad={() => setImgLoaded(true)}
            className={`product-card-image w-full h-full object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            loading="lazy" />
        </button>

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold rounded-full">-{discountPercent}%</span>
          )}
          {product.bestseller && (
            <span className="px-2.5 py-1 bg-gold text-white text-[10px] font-bold rounded-full">{t('bestSellers')}</span>
          )}
          {product.status === 'out_of_stock' && (
            <span className="px-2.5 py-1 bg-charcoal/80 text-white text-[10px] font-bold rounded-full">{t('outOfStock')}</span>
          )}
        </div>

        {/* Wishlist */}
        <button onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 end-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${isWished ? 'bg-gold text-white scale-110' : 'bg-white/90 text-charcoal hover:bg-gold hover:text-white'}`}>
          <Heart size={16} className={isWished ? 'fill-white' : ''} />
        </button>

        {/* Quick Add */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          {product.status !== 'out_of_stock' && (
            <button onClick={(e) => { e.stopPropagation(); addToCart(product, '', product.colors[0]?.name?.en || ''); }}
              className="w-full py-2.5 bg-charcoal/95 text-white text-xs font-medium rounded-xl hover:bg-gold transition-colors flex items-center justify-center gap-2 backdrop-blur-sm">
              <ShoppingBag size={14} /> {t('addToCart')}
            </button>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="px-1">
        <button onClick={() => navigateTo('product', { id: product.id })} className="text-start">
          <h3 className="text-sm font-medium text-charcoal line-clamp-2 leading-relaxed mb-1 group-hover:text-gold transition-colors">
            {product.name[lang]}
          </h3>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gold">{formatPrice(product.price)}</span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
          )}
        </div>
        {/* Colors */}
        {product.colors.length > 1 && (
          <div className="flex gap-1 mt-2">
            {product.colors.slice(0, 4).map((c: any, i: number) => (
              <span key={i} className="w-3.5 h-3.5 rounded-full border border-gray-200" style={{ backgroundColor: c.hex }} />
            ))}
            {product.colors.length > 4 && <span className="text-[10px] text-gray-400">+{product.colors.length - 4}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

// ============= HOME PAGE =============
export default function HomePage() {
  const { products, navigateTo, t, lang, isRTL } = useApp();
  const [heroSlide, setHeroSlide] = useState(0);

  const featured = products.filter(p => p.featured).slice(0, 4);
  const bestsellers = products.filter(p => p.bestseller).slice(0, 4);
  const newArrivals = [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);

  const heroSlides = [
    {
      title: lang === 'ar' ? 'أنوثة بلا حدود' : 'Limitless Femininity',
      subtitle: lang === 'ar' ? 'اكتشفي تشكيلتنا الفاخرة من اللانجري والأزياء النسائية المصممة لإبراز جمالك' : 'Discover our luxurious collection of lingerie and women\'s fashion designed to enhance your beauty',
      cta: t('shopNow'),
      bg: 'from-pink-light via-cream to-pink',
      action: () => navigateTo('products'),
    },
    {
      title: lang === 'ar' ? 'مجموعة العروس' : 'Bridal Collection',
      subtitle: lang === 'ar' ? 'تشكيلة حصرية لأجمل ليالي العمر' : 'Exclusive collection for the most beautiful nights',
      cta: t('exploreCollection'),
      bg: 'from-cream via-gold/5 to-cream-dark',
      action: () => navigateTo('products', { category: 'cat-5' }),
    },
    {
      title: lang === 'ar' ? 'عروض حصرية' : 'Exclusive Offers',
      subtitle: lang === 'ar' ? 'خصم يصل إلى 25% على مختارات مميزة' : 'Up to 25% off on selected items',
      cta: t('shopNow'),
      bg: 'from-charcoal via-charcoal to-gold/20',
      dark: true,
      action: () => navigateTo('products'),
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => setHeroSlide(s => (s + 1) % heroSlides.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = heroSlides[heroSlide];
  const ArrowNext = isRTL ? ChevronLeft : ChevronRight;
  const ArrowPrev = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div className="min-h-screen">
      {/* ===== HERO ===== */}
      <section className={`relative bg-gradient-to-${isRTL ? 'r' : 'l'} ${currentSlide.bg} overflow-hidden transition-all duration-1000`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="animate-fadeInUp" key={heroSlide}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gold/10 rounded-full mb-6">
                <Sparkles size={14} className="text-gold" />
                <span className="text-xs font-medium text-gold tracking-wide">VELOURÉ</span>
              </div>
              <h1 className={`font-heading text-4xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6 ${currentSlide.dark ? 'text-white' : 'text-charcoal'}`}>
                {currentSlide.title}
              </h1>
              <p className={`text-base lg:text-lg mb-8 max-w-lg leading-relaxed ${currentSlide.dark ? 'text-white/70' : 'text-gray-600'}`}>
                {currentSlide.subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={currentSlide.action}
                  className={`px-8 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 ${currentSlide.dark ? 'bg-gold text-white hover:bg-gold-light' : 'bg-charcoal text-white hover:bg-gold'}`}>
                  {currentSlide.cta}
                </button>
                <button onClick={() => navigateTo('products')}
                  className={`px-8 py-3.5 rounded-xl text-sm font-medium border transition-all duration-300 ${currentSlide.dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-charcoal/20 text-charcoal hover:bg-charcoal/5'}`}>
                  {t('exploreCollection')}
                </button>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="relative w-[400px] h-[500px]">
                <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-pink/30 rounded-3xl rotate-3" />
                <div className="absolute inset-0 bg-gradient-to-bl from-pink/40 to-gold/10 rounded-3xl -rotate-3" />
                <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                  <img src="https://images.pexels.com/photos/16455805/pexels-photo-16455805.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=800&w=600"
                    alt="Velouré Collection" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/30 to-transparent" />
                </div>
              </div>
            </div>
          </div>

          {/* Slide Controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={() => setHeroSlide(s => (s - 1 + heroSlides.length) % heroSlides.length)}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${currentSlide.dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-charcoal/20 text-charcoal hover:bg-charcoal/5'}`}>
              <ArrowPrev size={18} />
            </button>
            <div className="flex gap-2">
              {heroSlides.map((_, i) => (
                <button key={i} onClick={() => setHeroSlide(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === heroSlide ? 'w-8 bg-gold' : 'w-4 bg-gray-300'}`} />
              ))}
            </div>
            <button onClick={() => setHeroSlide(s => (s + 1) % heroSlides.length)}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${currentSlide.dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-charcoal/20 text-charcoal hover:bg-charcoal/5'}`}>
              <ArrowNext size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-3">{t('ourCategories')}</h2>
          <div className="w-16 h-0.5 bg-gold mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <button key={cat.id} onClick={() => navigateTo('products', { category: cat.id })}
              className="group relative overflow-hidden rounded-2xl aspect-[3/4] animate-fadeInUp opacity-0"
              style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'forwards' }}>
              <img src={cat.image} alt={cat.name[lang]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
              <div className="absolute inset-0 overlay-gradient" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white text-sm font-bold">{cat.name[lang]}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="bg-cream/50 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-2">{t('featuredProducts')}</h2>
              <div className="w-16 h-0.5 bg-gold" />
            </div>
            <button onClick={() => navigateTo('products', { filter: 'featured' })}
              className="text-sm font-medium text-gold hover:text-gold-dark transition-colors flex items-center gap-1">
              {t('viewAll')} <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* ===== BANNER ===== */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="bg-gradient-dark rounded-3xl overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="p-8 lg:p-16">
              <span className="text-gold text-sm font-medium tracking-wider">EXCLUSIVE</span>
              <h2 className="font-heading text-3xl lg:text-5xl font-bold text-white mt-3 mb-6 leading-tight">
                {lang === 'ar' ? 'استخدمي كود VELOURE20' : 'Use Code VELOURE20'}
              </h2>
              <p className="text-white/60 mb-8 text-sm leading-relaxed">
                {lang === 'ar' ? 'احصلي على خصم 20% على جميع المنتجات عند طلبك الأول' : 'Get 20% off all products on your first order'}
              </p>
              <button onClick={() => navigateTo('products')}
                className="px-8 py-3.5 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">
                {t('shopNow')}
              </button>
            </div>
            <div className="hidden lg:block h-full">
              <img src="https://images.pexels.com/photos/4505156/pexels-photo-4505156.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600"
                alt="Velouré" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== BESTSELLERS ===== */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-2">{t('bestSellers')}</h2>
            <div className="w-16 h-0.5 bg-gold" />
          </div>
          <button onClick={() => navigateTo('products', { filter: 'bestseller' })}
            className="text-sm font-medium text-gold hover:text-gold-dark transition-colors flex items-center gap-1">
            {t('viewAll')} <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {bestsellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* ===== OUR STORY ===== */}
      <section className="bg-gradient-luxury py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 text-center">
          <span className="text-gold text-sm font-medium tracking-wider">VELOURÉ</span>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mt-3 mb-6">{t('ourStory')}</h2>
          <div className="w-16 h-0.5 bg-gold mx-auto mb-8" />
          <p className="text-gray-600 text-base lg:text-lg leading-loose max-w-2xl mx-auto">{t('ourStoryText')}</p>
          <div className="flex justify-center gap-12 mt-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-gold font-heading">100%</div>
              <div className="text-xs text-gray-500 mt-1">{lang === 'ar' ? 'حرير طبيعي' : 'Natural Silk'}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gold font-heading">50+</div>
              <div className="text-xs text-gray-500 mt-1">{lang === 'ar' ? 'تصميم فريد' : 'Unique Designs'}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gold font-heading">10K+</div>
              <div className="text-xs text-gray-500 mt-1">{lang === 'ar' ? 'عميلة سعيدة' : 'Happy Customers'}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== NEW ARRIVALS ===== */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-2">{t('newArrivals')}</h2>
            <div className="w-16 h-0.5 bg-gold" />
          </div>
          <button onClick={() => navigateTo('products', { sort: 'newest' })}
            className="text-sm font-medium text-gold hover:text-gold-dark transition-colors flex items-center gap-1">
            {t('viewAll')} <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="bg-cream/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🚚', title: lang === 'ar' ? 'شحن لجميع المحافظات' : 'Shipping to All Provinces', desc: lang === 'ar' ? 'توصيل 1-5 أيام عمل' : 'Delivery in 1-5 business days' },
              { icon: '🔒', title: lang === 'ar' ? 'دفع آمن' : 'Secure Payment', desc: lang === 'ar' ? 'شام كاش وبطاقات ائتمان' : 'Sham Cash & Credit Cards' },
              { icon: '↩️', title: lang === 'ar' ? 'استرجاع سهل' : 'Easy Returns', desc: lang === 'ar' ? 'استرجاع خلال 14 يوم' : 'Returns within 14 days' },
              { icon: '💎', title: lang === 'ar' ? 'جودة فاخرة' : 'Premium Quality', desc: lang === 'ar' ? 'أجود الخامات العالمية' : 'Finest global materials' },
            ].map((f, i) => (
              <div key={i} className="text-center p-6 rounded-2xl bg-white/60 hover-lift">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h4 className="font-medium text-sm text-charcoal mb-1">{f.title}</h4>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spacer for mobile nav */}
      <div className="h-20 lg:h-0" />
    </div>
  );
}
