import { useState } from 'react';
import { useApp } from '../context';
import { Order } from '../types';
import { syrianProvinces } from '../data';
import { Minus, Plus, Trash2, Tag, ShoppingBag, CreditCard, Truck, CheckCircle, ArrowRight, Wallet } from 'lucide-react';

// ============= CART PAGE =============
export function CartPage() {
  const { cart, removeFromCart, updateCartQty, cartTotal, formatPrice, t, lang, navigateTo, applyDiscount } = useApp();
  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountError, setDiscountError] = useState('');

  const shippingCost = cartTotal >= 500000 ? 0 : 15000;
  const total = cartTotal + shippingCost - discountAmount;

  const handleApplyDiscount = () => {
    const result = applyDiscount(discountCode);
    if (result.valid) {
      setDiscountAmount(result.discount);
      setDiscountApplied(true);
      setDiscountError('');
    } else {
      setDiscountError(lang === 'ar' ? 'كود الخصم غير صالح أو الحد الأدنى للطلب غير محقق' : 'Invalid discount code or minimum order not met');
      setDiscountAmount(0);
      setDiscountApplied(false);
    }
  };

  if (cart.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">🛒</div>
      <h2 className="font-heading text-2xl font-bold text-charcoal mb-3">{t('emptyCart')}</h2>
      <p className="text-gray-500 text-sm mb-8">{lang === 'ar' ? 'لم تقومي بإضافة أي منتجات بعد' : "You haven't added any products yet"}</p>
      <button onClick={() => navigateTo('products')} className="px-8 py-3.5 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">
        {t('continueShopping')}
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal mb-8">{t('yourCart')} ({cart.length})</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 p-4 bg-white rounded-2xl border border-cream-dark/50 hover-lift">
              <button onClick={() => navigateTo('product', { id: item.product.id })} className="w-24 h-32 flex-shrink-0 rounded-xl overflow-hidden">
                <img src={item.product.images[0]} alt={item.product.name[lang]} className="w-full h-full object-cover" />
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm text-charcoal mb-1 truncate">{item.product.name[lang]}</h3>
                <p className="text-xs text-gray-500 mb-1">{t('color')}: {item.color}</p>
                <p className="text-sm font-bold text-gold">{formatPrice(item.product.price)}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-cream-dark rounded-lg overflow-hidden">
                    <button onClick={() => updateCartQty(item.product.id, item.size, item.color, item.quantity - 1)}
                      className="px-2.5 py-1.5 hover:bg-cream transition-colors"><Minus size={14} /></button>
                    <span className="px-3 text-sm font-medium tabular-nums">{item.quantity}</span>
                    <button onClick={() => updateCartQty(item.product.id, item.size, item.color, item.quantity + 1)}
                      className="px-2.5 py-1.5 hover:bg-cream transition-colors"><Plus size={14} /></button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">{formatPrice(item.product.price * item.quantity)}</span>
                    <button onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl border border-cream-dark/50 p-6">
            <h3 className="font-heading text-lg font-bold text-charcoal mb-4">{t('orderSummary')}</h3>
            <div className="mb-6">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute top-1/2 -translate-y-1/2 start-3 text-gray-400" />
                  <input type="text" value={discountCode} onChange={e => { setDiscountCode(e.target.value.toUpperCase()); setDiscountError(''); }}
                    placeholder={t('discountCode')} className="w-full ps-9 pe-3 py-2.5 bg-cream/50 rounded-lg border border-cream-dark text-sm" />
                </div>
                <button onClick={handleApplyDiscount} disabled={!discountCode}
                  className="px-4 py-2.5 bg-charcoal text-white rounded-lg text-sm font-medium hover:bg-gold transition-colors disabled:opacity-50">
                  {t('applyCode')}
                </button>
              </div>
              {discountError && <p className="text-red-500 text-xs mt-1">{discountError}</p>}
              {discountApplied && <p className="text-emerald-500 text-xs mt-1">✓ {lang === 'ar' ? 'تم تطبيق الخصم' : 'Discount applied'}</p>}
            </div>
            <div className="space-y-3 text-sm border-t border-cream-dark pt-4">
              <div className="flex justify-between">
                <span className="text-gray-500">{t('subtotal')}</span>
                <span className="font-medium">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('shippingCost')}</span>
                <span className="font-medium">{shippingCost === 0 ? <span className="text-emerald-500">{t('free')}</span> : formatPrice(shippingCost)}</span>
              </div>
              {discountApplied && (
                <div className="flex justify-between text-emerald-600">
                  <span>{t('discount')}</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-cream-dark">
                <span className="font-bold text-charcoal">{t('total')}</span>
                <span className="font-bold text-gold text-lg">{formatPrice(total)}</span>
              </div>
            </div>
            {cartTotal < 500000 && (
              <p className="text-xs text-gray-500 mt-3 text-center">
                {lang === 'ar' ? `أضيفي ${formatPrice(500000 - cartTotal)} للحصول على شحن مجاني` : `Add ${formatPrice(500000 - cartTotal)} for free shipping`}
              </p>
            )}
            <button onClick={() => navigateTo('checkout')}
              className="w-full mt-6 py-3.5 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors flex items-center justify-center gap-2">
              {t('checkout')} <ArrowRight size={16} />
            </button>
            <button onClick={() => navigateTo('products')}
              className="w-full mt-3 py-3 text-sm text-gray-500 hover:text-charcoal transition-colors">
              {t('continueShopping')}
            </button>
          </div>
        </div>
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}

// ============= CHECKOUT PAGE =============
export function CheckoutPage() {
  const { cart, cartTotal, formatPrice, t, lang, navigateTo, placeOrder } = useApp();
  const [step, setStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState<Order | null>(null);
  const [discountCode] = useState('');
  const [discountAmount] = useState(0);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', province: '', city: '', country: lang === 'ar' ? 'سوريا' : 'Syria', postalCode: '',
    paymentMethod: 'cod', notes: ''
  });

  if (cart.length === 0 && !orderPlaced) { navigateTo('cart'); return null; }

  const shippingCost = cartTotal >= 500000 ? 0 : 15000;
  const total = cartTotal + shippingCost - discountAmount;

  const handlePlaceOrder = () => {
    const order = placeOrder({
      firstName: form.firstName, lastName: form.lastName, email: form.email, phone: '+963' + form.phone,
      address: form.address, city: form.province || form.city, country: form.country, postalCode: ''
    }, discountCode || undefined, form.notes || undefined);
    setOrderPlaced(order);
    setStep(3);
  };

  if (orderPlaced) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fadeInUp">
      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-emerald-500" />
      </div>
      <h2 className="font-heading text-3xl font-bold text-charcoal mb-3">{t('orderPlaced')}</h2>
      <p className="text-gray-500 mb-2">{t('orderPlacedText')}</p>
      <p className="text-sm text-gold font-bold mb-8">{t('orderNumber')}: {orderPlaced.id}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigateTo('orders')} className="px-6 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('trackOrder')}</button>
        <button onClick={() => navigateTo('products')} className="px-6 py-3 border border-cream-dark rounded-xl text-sm font-medium">{t('continueShopping')}</button>
      </div>
    </div>
  );

  const updateForm = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <div className="flex items-center justify-center gap-4 mb-12">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? 'bg-gold text-white' : 'bg-cream text-gray-400'}`}>{s}</div>
            <span className={`text-xs font-medium hidden sm:inline ${step >= s ? 'text-charcoal' : 'text-gray-400'}`}>
              {s === 1 ? t('shippingInfo') : s === 2 ? t('paymentInfo') : t('orderSummary')}
            </span>
            {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-gold' : 'bg-cream-dark'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          {step === 1 && (
            <div className="animate-fadeIn">
              <h2 className="font-heading text-xl font-bold mb-6">{t('shippingInfo')}</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('firstName')}</label>
                  <input type="text" value={form.firstName} onChange={e => updateForm('firstName', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('lastName')}</label>
                  <input type="text" value={form.lastName} onChange={e => updateForm('lastName', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('emailAddress')}</label>
                  <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('phone')}</label>
                  <div className="flex">
                    <span className="px-4 py-3 bg-cream/60 border border-cream-dark rounded-s-xl text-sm font-medium text-gray-600 flex items-center gap-1 whitespace-nowrap">
                      🇸🇾 +963
                    </span>
                    <input type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder={lang === 'ar' ? '9XXXXXXXX' : '9XXXXXXXX'}
                      className="w-full px-4 py-3 bg-cream/30 rounded-e-xl border border-cream-dark border-s-0 text-sm" />
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('province')}</label>
                  <select value={form.province} onChange={e => updateForm('province', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm">
                    <option value="">{t('selectProvince')}</option>
                    {syrianProvinces.map(p => (
                      <option key={p.en} value={p[lang === 'ar' ? 'ar' : 'en']}>{p[lang === 'ar' ? 'ar' : 'en']}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('address')}</label>
                  <input type="text" value={form.address} onChange={e => updateForm('address', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('city')}/{lang === 'ar' ? 'المنطقة' : 'Area'}</label>
                  <input type="text" value={form.city} onChange={e => updateForm('city', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{t('orderNotes')}</label>
                  <textarea value={form.notes} onChange={e => updateForm('notes', e.target.value)}
                    className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm h-20 resize-none" />
                </div>
              </div>
              <button onClick={() => setStep(2)} className="mt-6 px-8 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('next')}</button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fadeIn">
              <h2 className="font-heading text-xl font-bold mb-6">{t('paymentInfo')}</h2>
              <div className="space-y-3">
                {[
                  { key: 'cod', icon: <Truck size={20} />, label: t('cashOnDelivery'), desc: lang === 'ar' ? 'ادفعي نقداً عند استلام طلبك' : 'Pay cash when you receive your order' },
                  { key: 'shamcash', icon: <Wallet size={20} />, label: t('shamCash'), desc: lang === 'ar' ? 'الدفع الإلكتروني عبر شام كاش' : 'Electronic payment via Sham Cash' },
                  { key: 'card', icon: <CreditCard size={20} />, label: t('creditCard'), desc: lang === 'ar' ? 'فيزا، ماستركارد' : 'Visa, Mastercard' },
                  { key: 'transfer', icon: <ShoppingBag size={20} />, label: t('bankTransfer'), desc: lang === 'ar' ? 'تحويل بنكي مباشر' : 'Direct bank transfer' },
                ].map(method => (
                  <button key={method.key} onClick={() => updateForm('paymentMethod', method.key)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-start ${form.paymentMethod === method.key ? 'border-gold bg-gold/5' : 'border-cream-dark hover:border-gold/30'}`}>
                    <span className={form.paymentMethod === method.key ? 'text-gold' : 'text-gray-400'}>{method.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-charcoal">{method.label}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                    {form.paymentMethod === method.key && (
                      <CheckCircle size={20} className="text-gold ms-auto flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* Sham Cash Info */}
              {form.paymentMethod === 'shamcash' && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl animate-fadeIn">
                  <p className="text-sm text-blue-700">
                    {lang === 'ar'
                      ? '💳 سيتم تحويلك إلى بوابة دفع شام كاش لإتمام العملية بأمان بعد تأكيد الطلب.'
                      : '💳 You will be redirected to Sham Cash payment gateway to securely complete your payment after confirming the order.'}
                  </p>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="px-6 py-3 border border-cream-dark rounded-xl text-sm font-medium">{t('back')}</button>
                <button onClick={() => setStep(3)} className="px-8 py-3 bg-gold text-white rounded-xl text-sm font-medium">{t('next')}</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fadeIn">
              <h2 className="font-heading text-xl font-bold mb-6">{t('orderSummary')}</h2>
              <div className="space-y-3 mb-6">
                {cart.map(item => (
                  <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex items-center gap-3 p-3 bg-cream/30 rounded-xl">
                    <img src={item.product.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{item.product.name[lang]}</p>
                      <p className="text-[10px] text-gray-500">{item.color} | ×{item.quantity}</p>
                    </div>
                    <span className="text-sm font-bold">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-cream/50 rounded-xl text-sm space-y-1 mb-4">
                <p><strong>{t('shippingInfo')}:</strong> {form.firstName} {form.lastName}</p>
                <p><strong>{t('province')}:</strong> {form.province}</p>
                <p><strong>{t('address')}:</strong> {form.address}</p>
                <p><strong>{t('phone')}:</strong> +963{form.phone}</p>
                <p><strong>{t('paymentInfo')}:</strong> {
                  form.paymentMethod === 'cod' ? t('cashOnDelivery') :
                  form.paymentMethod === 'shamcash' ? t('shamCash') :
                  form.paymentMethod === 'card' ? t('creditCard') : t('bankTransfer')
                }</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="px-6 py-3 border border-cream-dark rounded-xl text-sm font-medium">{t('back')}</button>
                <button onClick={handlePlaceOrder}
                  className="flex-1 py-3 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">{t('placeOrder')}</button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 bg-white rounded-2xl border border-cream-dark/50 p-6">
            <h3 className="font-heading text-lg font-bold mb-4">{t('orderSummary')}</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">{t('subtotal')} ({cart.length} {t('items')})</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">{t('shippingCost')}</span><span>{shippingCost === 0 ? <span className="text-emerald-500">{t('free')}</span> : formatPrice(shippingCost)}</span></div>
              {discountAmount > 0 && <div className="flex justify-between text-emerald-600"><span>{t('discount')}</span><span>-{formatPrice(discountAmount)}</span></div>}
              <div className="flex justify-between pt-3 border-t border-cream-dark"><span className="font-bold">{t('total')}</span><span className="font-bold text-gold text-lg">{formatPrice(total)}</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-20 lg:h-8" />
    </div>
  );
}
