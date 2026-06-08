import { useState, useEffect } from 'react';
import { useApp } from '../context';
import { ProductCard } from './Home';
import { Heart, ShoppingBag, Minus, Plus, ChevronRight, ChevronLeft, Truck, RotateCcw, Shield } from 'lucide-react';

export default function ProductDetailPage() {
  const { products, pageData, formatPrice, t, lang, isRTL, addToCart, toggleWishlist, isInWishlist, addRecentlyViewed, navigateTo } = useApp();
  const product = products.find(p => p.id === pageData?.id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    if (product) {
      addRecentlyViewed(product.id);
      setSelectedColor(product.colors[0]?.name?.en || '');
    }
  }, [product?.id]);

  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">😔</div>
      <h2 className="font-heading text-2xl font-bold text-charcoal mb-4">{lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'}</h2>
      <button onClick={() => navigateTo('products')} className="px-6 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('continueShopping')}</button>
    </div>
  );

  const isWished = isInWishlist(product.id);
  const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const recentlyViewedIds = JSON.parse(localStorage.getItem('veloure-recent') || '[]').filter((id: string) => id !== product.id).slice(0, 4);
  const recentlyViewedProducts = recentlyViewedIds.map((id: string) => products.find(p => p.id === id)).filter(Boolean).slice(0, 4);
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = hasDiscount && product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;
  const isAvailable = product.status === 'available';
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <button onClick={() => navigateTo('home')} className="hover:text-gold">{t('home')}</button>
        <span>/</span>
        <button onClick={() => navigateTo('products')} className="hover:text-gold">{t('shop')}</button>
        <span>/</span>
        <span className="text-charcoal font-medium truncate max-w-[200px]">{product.name[lang]}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
        {/* ===== IMAGE GALLERY ===== */}
        <div>
          {/* Main Image - no zoom */}
          <div className="relative overflow-hidden rounded-2xl bg-cream/50 aspect-[3/4] mb-4">
            <img src={product.images[selectedImage]} alt={product.name[lang]}
              className="w-full h-full object-cover" />

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <button onClick={() => setSelectedImage(i => (i - 1 + product.images.length) % product.images.length)}
                  className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors">
                  <PrevIcon size={18} />
                </button>
                <button onClick={() => setSelectedImage(i => (i + 1) % product.images.length)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors">
                  <NextIcon size={18} />
                </button>
              </>
            )}

            {/* Badges */}
            <div className="absolute top-4 start-4 flex flex-col gap-2">
              {hasDiscount && <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">-{discountPercent}%</span>}
              {product.bestseller && <span className="px-3 py-1 bg-gold text-white text-xs font-bold rounded-full">⭐ {t('bestSellers')}</span>}
              {!isAvailable && <span className="px-3 py-1 bg-charcoal/80 text-white text-xs font-bold rounded-full">{t('outOfStock')}</span>}
            </div>
          </div>

          {/* Thumbnails */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button key={i} onClick={() => setSelectedImage(i)}
                className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${i === selectedImage ? 'border-gold scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* ===== PRODUCT INFO ===== */}
        <div>
          <h1 className="font-heading text-2xl lg:text-3xl font-bold text-charcoal leading-tight mb-3">{product.name[lang]}</h1>

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-bold text-gold">{formatPrice(product.price)}</span>
            {hasDiscount && product.comparePrice && <span className="text-lg text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>}
            {hasDiscount && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">-{discountPercent}%</span>}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed mb-6">{product.description[lang]}</p>

          {/* Color Selection */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-charcoal mb-3">{t('selectColor')}</h4>
            <div className="flex gap-3">
              {product.colors.map((color, i) => (
                <button key={i} onClick={() => setSelectedColor(color.name.en)}
                  className={`group relative w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center ${selectedColor === color.name.en ? 'border-gold scale-110' : 'border-gray-200 hover:border-gold/50'}`}>
                  <span className="w-7 h-7 rounded-full" style={{ backgroundColor: color.hex }} />
                  <span className="absolute -bottom-6 text-[10px] text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">{color.name[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Material */}
          <div className="mb-6 p-4 bg-cream/50 rounded-xl">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500">{t('material')}:</span>
              <span className="font-medium text-charcoal">{product.material[lang]}</span>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex gap-3 mb-4">
            <div className="flex items-center border border-cream-dark rounded-xl overflow-hidden">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-3 hover:bg-cream transition-colors"><Minus size={16} /></button>
              <span className="px-4 py-3 text-sm font-medium tabular-nums min-w-[40px] text-center">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} className="px-3 py-3 hover:bg-cream transition-colors"><Plus size={16} /></button>
            </div>
            <button disabled={!isAvailable}
              onClick={() => { if (selectedColor) { addToCart(product, '', selectedColor, quantity); } }}
              className={`flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${isAvailable ? 'bg-charcoal text-white hover:bg-gold' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              <ShoppingBag size={18} /> {isAvailable ? t('addToCart') : t('outOfStock')}
            </button>
            <button onClick={() => toggleWishlist(product.id)}
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${isWished ? 'bg-gold text-white border-gold' : 'border-cream-dark hover:border-gold'}`}>
              <Heart size={18} className={isWished ? 'fill-white' : ''} />
            </button>
          </div>

          {/* Stock Warning */}
          {product.stock <= 10 && product.stock > 0 && isAvailable && (
            <div className="mb-4 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
              🔥 {lang === 'ar' ? `متبقي ${product.stock} فقط!` : `Only ${product.stock} left!`}
            </div>
          )}

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { icon: <Truck size={18} />, text: lang === 'ar' ? 'شحن لجميع المحافظات' : 'Shipping to All Provinces' },
              { icon: <RotateCcw size={18} />, text: lang === 'ar' ? 'استرجاع 14 يوم' : '14 Day Returns' },
              { icon: <Shield size={18} />, text: lang === 'ar' ? 'دفع آمن' : 'Secure Payment' },
            ].map((f, i) => (
              <div key={i} className="flex flex-col items-center gap-2 p-3 bg-cream/30 rounded-xl text-center">
                <span className="text-gold">{f.icon}</span>
                <span className="text-[10px] text-gray-500">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="mt-16">
        <div className="flex gap-6 border-b border-cream-dark mb-8">
          {['description', 'care', 'shipping'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === tab ? 'border-gold text-gold' : 'border-transparent text-gray-500 hover:text-charcoal'}`}>
              {t(tab)}
            </button>
          ))}
        </div>
        <div className="max-w-3xl text-sm text-gray-600 leading-loose">
          {activeTab === 'description' && <p>{product.description[lang]}</p>}
          {activeTab === 'care' && (
            <ul className="space-y-2">
              {(lang === 'ar' ? ['غسيل يدوي بارد', 'لا تستخدم المبيض', 'جفف على سطح مستوٍ', 'كوي على درجة حرارة منخفضة'] : ['Cold hand wash', 'Do not bleach', 'Dry flat', 'Low iron']).map((item, i) => (
                <li key={i} className="flex items-center gap-2">• {item}</li>
              ))}
            </ul>
          )}
          {activeTab === 'shipping' && (
            <ul className="space-y-2">
              {(lang === 'ar' ? ['شحن مجاني للطلبات فوق 500,000 ل.س', 'التوصيل خلال 1-5 أيام عمل حسب المحافظة', 'إمكانية الاسترجاع خلال 14 يوم', 'الدفع عند الاستلام متاح'] : ['Free shipping on orders over 500,000 SYP', 'Delivery in 1-5 business days by province', 'Returns within 14 days', 'Cash on delivery available']).map((item, i) => (
                <li key={i} className="flex items-center gap-2">✓ {item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ===== RELATED PRODUCTS ===== */}
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="font-heading text-2xl font-bold text-charcoal mb-8">{t('relatedProducts')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {relatedProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      )}

      {/* ===== RECENTLY VIEWED ===== */}
      {recentlyViewedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="font-heading text-2xl font-bold text-charcoal mb-8">{t('recentlyViewed')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {recentlyViewedProducts.map((p: any, i: number) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      )}

      <div className="h-20 lg:h-8" />
    </div>
  );
}
