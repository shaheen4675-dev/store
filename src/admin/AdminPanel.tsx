import { useState, useRef, useCallback } from 'react';
import { useApp } from '../context';
import { categories } from '../data';
import { Product } from '../types';
import { compressImageFile } from '../utils/storage';
import {
  BarChart3, Package, Users, Tag, Layout, Settings, Plus, Pencil, Trash2, Upload, X,
  TrendingUp, DollarSign, ShoppingCart, AlertTriangle, Check, ChevronRight
} from 'lucide-react';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'discounts' | 'homepage' | 'settings';

export default function AdminPanel() {
  const { t, products, setProducts, orders } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  const tabs: { key: AdminTab; icon: any; label: string }[] = [
    { key: 'dashboard', icon: BarChart3, label: t('dashboard') },
    { key: 'products', icon: Package, label: t('manageProducts') },
    { key: 'orders', icon: ShoppingCart, label: t('manageOrders') },
    { key: 'customers', icon: Users, label: t('manageCustomers') },
    { key: 'discounts', icon: Tag, label: t('manageDiscounts') },
    { key: 'homepage', icon: Layout, label: t('homepageManager') },
    { key: 'settings', icon: Settings, label: t('settings') },
  ];

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-cream/30 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-charcoal text-white p-6">
        <h2 className="font-heading text-2xl font-bold text-gradient-gold mb-8">Velouré Admin</h2>
        <nav className="space-y-1 flex-1">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${activeTab === tab.key ? 'bg-gold/20 text-gold' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </nav>
        <div className="text-xs text-white/30 mt-4">v1.0.0</div>
      </aside>

      {/* Mobile Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-charcoal flex overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 min-w-[60px] py-3 flex flex-col items-center gap-1 ${activeTab === tab.key ? 'text-gold' : 'text-white/40'}`}>
            <tab.icon size={18} />
            <span className="text-[9px]">{tab.label.slice(0, 8)}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-auto">
        {activeTab === 'dashboard' && <DashboardTab products={products} orders={orders} totalRevenue={totalRevenue} />}
        {activeTab === 'products' && <ProductsTab products={products} setProducts={setProducts} />}
        {activeTab === 'orders' && <OrdersTab />}
        {activeTab === 'customers' && <CustomersTab />}
        {activeTab === 'discounts' && <DiscountsTab />}
        {activeTab === 'homepage' && <HomepageTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}

// ===== DASHBOARD =====
function DashboardTab({ products, orders, totalRevenue }: { products: Product[]; orders: any[]; totalRevenue: number }) {
  const { t, lang, formatPrice } = useApp();
  const stats = [
    { icon: DollarSign, label: t('totalSales'), value: formatPrice(totalRevenue), color: 'bg-emerald-100 text-emerald-600' },
    { icon: ShoppingCart, label: t('totalOrders2'), value: orders.length.toString(), color: 'bg-blue-100 text-blue-600' },
    { icon: Package, label: t('totalProducts'), value: products.length.toString(), color: 'bg-purple-100 text-purple-600' },
    { icon: TrendingUp, label: t('conversionRate'), value: '3.2%', color: 'bg-amber-100 text-amber-600' },
  ];

  const monthlyData = [65, 45, 78, 52, 90, 68, 85, 72, 95, 60, 88, 75];
  const maxVal = Math.max(...monthlyData);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-6">{t('dashboard')}</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-cream-dark/30 hover-lift">
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon size={20} />
            </div>
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-xl font-bold text-charcoal">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl p-6 border border-cream-dark/30">
          <h3 className="font-medium text-charcoal mb-4">{t('monthlyRevenue')}</h3>
          <div className="flex items-end gap-2 h-48">
            {monthlyData.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-gold/20 rounded-t-lg relative overflow-hidden" style={{ height: `${(val / maxVal) * 100}%` }}>
                  <div className="absolute inset-0 bg-gold rounded-t-lg opacity-80 hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-[9px] text-gray-400">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 border border-cream-dark/30">
          <h3 className="font-medium text-charcoal mb-4">{lang === 'ar' ? 'أحدث الطلبات' : 'Recent Orders'}</h3>
          <div className="space-y-3">
            {orders.slice(0, 5).map(order => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-cream-dark/30 last:border-0">
                <div>
                  <p className="text-sm font-medium">{order.id}</p>
                  <p className="text-xs text-gray-500">{order.customer.firstName} {order.customer.lastName}</p>
                </div>
                <div className="text-end">
                  <p className="text-sm font-bold text-gold">{formatPrice(order.total)}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {t(order.status)}
                  </span>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-sm text-gray-400 text-center py-4">{lang === 'ar' ? 'لا توجد طلبات بعد' : 'No orders yet'}</p>}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {products.filter(p => p.stock <= 10 && p.stock > 0).length > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <h3 className="flex items-center gap-2 font-medium text-amber-700 mb-3"><AlertTriangle size={18} /> {t('lowStock')}</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {products.filter(p => p.stock <= 10 && p.stock > 0).map(p => (
              <div key={p.id} className="bg-white rounded-xl p-3 flex items-center gap-2">
                <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <p className="text-xs font-medium truncate max-w-[100px]">{p.name[lang]}</p>
                  <p className="text-xs text-red-500 font-bold">{p.stock} {lang === 'ar' ? 'متبقي' : 'left'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ===== PRODUCTS TAB =====
function ProductsTab({ products, setProducts }: { products: Product[]; setProducts: React.Dispatch<React.SetStateAction<Product[]>> }) {
  const { t, lang, formatPrice } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-charcoal">{t('manageProducts')}</h1>
        <button onClick={() => { setEditingProduct(null); setShowForm(true); }}
          className="px-4 py-2.5 bg-gold text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-gold-dark transition-colors">
          <Plus size={16} /> {t('addProduct')}
        </button>
      </div>

      {/* Products Grid */}
      <div className="bg-white rounded-2xl border border-cream-dark/30 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream/50">
            <tr>
              <th className="text-start px-4 py-3 font-medium text-gray-600">{t('productName')}</th>
              <th className="text-start px-4 py-3 font-medium text-gray-600 hidden md:table-cell">{t('productCategory')}</th>
              <th className="text-start px-4 py-3 font-medium text-gray-600">{t('productPrice')}</th>
              <th className="text-start px-4 py-3 font-medium text-gray-600 hidden md:table-cell">{t('productStock')}</th>
              <th className="text-start px-4 py-3 font-medium text-gray-600">{t('status')}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-t border-cream-dark/30 hover:bg-cream/20 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <span className="font-medium text-charcoal truncate max-w-[200px]">{product.name[lang]}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{categories.find(c => c.id === product.category)?.name[lang]}</td>
                <td className="px-4 py-3 font-bold text-gold">{formatPrice(product.price)}</td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${product.stock <= 10 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${product.status === 'available' ? 'bg-emerald-100 text-emerald-600' : product.status === 'out_of_stock' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                    {t(product.status === 'available' ? 'available' : product.status === 'out_of_stock' ? 'outOfStock' : 'comingSoon')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => { setEditingProduct(product); setShowForm(true); }}
                      className="p-2 hover:bg-cream rounded-lg transition-colors"><Pencil size={14} className="text-blue-500" /></button>
                    {deleteConfirm === product.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg"><Check size={14} className="text-red-500" /></button>
                        <button onClick={() => setDeleteConfirm(null)} className="p-2 hover:bg-cream rounded-lg"><X size={14} className="text-gray-400" /></button>
                      </div>
                    ) : (
                      <button onClick={() => setDeleteConfirm(product.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} className="text-red-400" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Form Modal */}
      {showForm && <ProductForm product={editingProduct} onClose={() => { setShowForm(false); setEditingProduct(null); }} />}
    </div>
  );
}

// ===== PRODUCT FORM WITH IMAGE UPLOAD =====
function ProductForm({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { setProducts, lang, t } = useApp();
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [form, setForm] = useState({
    nameAr: product?.name.ar || '', nameEn: product?.name.en || '',
    descAr: product?.description.ar || '', descEn: product?.description.en || '',
    price: product?.price?.toString() || '', comparePrice: product?.comparePrice?.toString() || '',
    category: product?.category || categories[0].id,
    stock: product?.stock?.toString() || '0',
    status: product?.status || 'available' as Product['status'],
    materialAr: product?.material.ar || '', materialEn: product?.material.en || '',
    sizes: product?.sizes.join(',') || 'XS,S,M,L,XL',
    featured: product?.featured || false,
    bestseller: product?.bestseller || false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateForm = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const handleImageUpload = useCallback(async (files: FileList) => {
    setIsUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
        continue;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) continue;

      try {
        const compressed = await compressImageFile(file);
        setImages(prev => [...prev, compressed]);
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      } catch {
        console.error('Image processing failed for', file.name);
      }
    }

    setIsUploading(false);
    setUploadProgress(100);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files.length) handleImageUpload(e.dataTransfer.files);
  }, [handleImageUpload]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };

  const removeImage = (index: number) => setImages(prev => prev.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      id: product?.id || 'p' + Date.now(),
      name: { ar: form.nameAr, en: form.nameEn },
      description: { ar: form.descAr, en: form.descEn },
      price: Number(form.price),
      comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
      images: images.length > 0 ? images : ['https://via.placeholder.com/600x800?text=No+Image'],
      category: form.category,
      sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
      colors: [{ name: { ar: 'أسود', en: 'Black' }, hex: '#1A1A1A' }],
      material: { ar: form.materialAr, en: form.materialEn },
      stock: Number(form.stock),
      status: form.status,
      featured: form.featured,
      bestseller: form.bestseller,
      tags: [],
      createdAt: product?.createdAt || new Date().toISOString().split('T')[0],
    };

    if (product) {
      setProducts(prev => prev.map(p => p.id === product.id ? newProduct : p));
    } else {
      setProducts(prev => [...prev, newProduct]);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 p-4 overflow-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 lg:p-8 my-8 animate-scaleIn">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-bold">{product ? t('editProduct') : t('addProduct')}</h2>
          <button onClick={onClose}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div>
            <label className="text-sm font-medium text-charcoal mb-2 block">{t('productImages')}</label>
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-cream-dark rounded-2xl p-8 text-center cursor-pointer hover:border-gold hover:bg-gold/5 transition-all"
            >
              <Upload size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-sm text-gray-500">{t('dragDrop')}</p>
              <p className="text-xs text-gray-400 mt-1">{t('or')} <span className="text-gold underline">{t('browse')}</span></p>
              <p className="text-[10px] text-gray-400 mt-2">JPG, PNG, WEBP, AVIF • Max 10MB</p>
              <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden"
                onChange={e => e.target.files && handleImageUpload(e.target.files)} />
            </div>

            {/* Progress */}
            {isUploading && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{lang === 'ar' ? 'جاري الرفع...' : 'Uploading...'}</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-cream rounded-full h-2">
                  <div className="bg-gold rounded-full h-2 transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {/* Image Previews */}
            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-20 h-20 rounded-xl object-cover border border-cream-dark" />
                    <button type="button" onClick={() => removeImage(i)}
                      className="absolute -top-2 -end-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={10} />
                    </button>
                    <span className="absolute bottom-1 start-1 text-[8px] bg-black/60 text-white px-1 rounded">{i + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Name fields */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productName')} (AR)</label>
              <input type="text" value={form.nameAr} onChange={e => updateForm('nameAr', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productName')} (EN)</label>
              <input type="text" value={form.nameEn} onChange={e => updateForm('nameEn', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
          </div>

          {/* Description */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('description')} (AR)</label>
              <textarea value={form.descAr} onChange={e => updateForm('descAr', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm h-24 resize-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('description')} (EN)</label>
              <textarea value={form.descEn} onChange={e => updateForm('descEn', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm h-24 resize-none" />
            </div>
          </div>

          {/* Price, Stock, Category */}
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productPrice')}</label>
              <input type="number" value={form.price} onChange={e => updateForm('price', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productComparePrice')}</label>
              <input type="number" value={form.comparePrice} onChange={e => updateForm('comparePrice', e.target.value)}
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productStock')}</label>
              <input type="number" value={form.stock} onChange={e => updateForm('stock', e.target.value)} required
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('productCategory')}</label>
              <select value={form.category} onChange={e => updateForm('category', e.target.value)}
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{t('status')}</label>
              <select value={form.status} onChange={e => updateForm('status', e.target.value)}
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm">
                <option value="available">{t('available')}</option>
                <option value="out_of_stock">{t('outOfStock')}</option>
                <option value="coming_soon">{t('comingSoon')}</option>
              </select>
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">{t('size')} (comma separated)</label>
            <input type="text" value={form.sizes} onChange={e => updateForm('sizes', e.target.value)}
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" placeholder="XS, S, M, L, XL" />
          </div>

          {/* Flags */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={e => updateForm('featured', e.target.checked)}
                className="w-4 h-4 accent-gold rounded" />
              {t('featuredProducts')}
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.bestseller} onChange={e => updateForm('bestseller', e.target.checked)}
                className="w-4 h-4 accent-gold rounded" />
              {t('bestSellers')}
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-cream-dark rounded-xl text-sm font-medium">{t('cancel')}</button>
            <button type="submit" className="flex-1 py-3 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">{t('save')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===== ORDERS TAB =====
function OrdersTab() {
  const { orders, formatPrice, t, lang } = useApp();
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const updateOrderStatus = (orderId: string, status: string) => {
    const stored = JSON.parse(localStorage.getItem('veloure-orders') || '[]');
    const updated = stored.map((o: any) => o.id === orderId ? { ...o, status } : o);
    localStorage.setItem('veloure-orders', JSON.stringify(updated));
    window.location.reload();
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-6">{t('manageOrders')}</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${filter === s ? 'bg-gold text-white' : 'bg-cream text-gray-600 hover:bg-cream-dark'}`}>
            {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : t(s)} ({s === 'all' ? orders.length : orders.filter(o => o.status === s).length})
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filtered.map(order => (
          <div key={order.id} className="bg-white rounded-2xl border border-cream-dark/30 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-medium text-charcoal">{order.id}</h3>
                <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</p>
                <p className="text-xs text-gray-500 mt-1">{order.customer.firstName} {order.customer.lastName} • {order.customer.phone}</p>
              </div>
              <div className="flex items-center gap-3">
                <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-cream-dark text-xs">
                  {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                    <option key={s} value={s}>{t(s)}</option>
                  ))}
                </select>
                <span className="text-lg font-bold text-gold">{formatPrice(order.total)}</span>
              </div>
            </div>

            {/* Order Items */}
            <div className="border-t border-cream-dark/30 pt-3 space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <img src={item.product.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                  <span className="text-xs flex-1">{item.product.name[lang]} × {item.quantity}</span>
                  <span className="text-xs font-medium">{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400">{lang === 'ar' ? 'لا توجد طلبات' : 'No orders'}</div>}
      </div>
    </div>
  );
}

// ===== CUSTOMERS TAB =====
function CustomersTab() {
  const { lang, orders } = useApp();
  const customers = JSON.parse(localStorage.getItem('veloure-users') || '[]');

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-6">{lang === 'ar' ? 'إدارة العملاء' : 'Manage Customers'}</h1>
      <div className="bg-white rounded-2xl border border-cream-dark/30 overflow-hidden">
        {customers.length === 0 ? (
          <div className="text-center py-12 text-gray-400">{lang === 'ar' ? 'لا يوجد عملاء مسجلين' : 'No registered customers'}</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-cream/50">
              <tr>
                <th className="text-start px-4 py-3 font-medium text-gray-600">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-600">{lang === 'ar' ? 'البريد' : 'Email'}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-600">{lang === 'ar' ? 'تاريخ التسجيل' : 'Registered'}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c: any, i: number) => (
                <tr key={i} className="border-t border-cream-dark/30">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-gray-500">{c.email}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="mt-6 bg-white rounded-2xl border border-cream-dark/30 p-5">
        <h3 className="font-medium text-charcoal mb-3">{lang === 'ar' ? 'إحصائيات' : 'Statistics'}</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-cream/30 rounded-xl">
            <p className="text-2xl font-bold text-gold">{customers.length}</p>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'عميل مسجل' : 'Registered'}</p>
          </div>
          <div className="text-center p-3 bg-cream/30 rounded-xl">
            <p className="text-2xl font-bold text-gold">{orders.length}</p>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'إجمالي الطلبات' : 'Total Orders'}</p>
          </div>
          <div className="text-center p-3 bg-cream/30 rounded-xl">
            <p className="text-2xl font-bold text-gold">{orders.reduce((sum, o) => sum + o.total, 0) > 0 ? Math.round(orders.reduce((sum, o) => sum + o.total, 0) / Math.max(orders.length, 1)) : 0}</p>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'متوسط الطلب' : 'Avg Order'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== DISCOUNTS TAB =====
function DiscountsTab() {
  const { lang, t } = useApp();
  const [codes, setCodes] = useState(() => JSON.parse(localStorage.getItem('veloure-discounts') || 'null') || []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', type: 'percentage', value: '', minOrder: '', maxUses: '' });

  const handleCreate = () => {
    const newCode = {
      id: 'd' + Date.now(),
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrder: form.minOrder ? Number(form.minOrder) : undefined,
      maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      usedCount: 0,
      active: true,
    };
    const updated = [...codes, newCode];
    setCodes(updated);
    localStorage.setItem('veloure-discounts', JSON.stringify(updated));
    setShowForm(false);
    setForm({ code: '', type: 'percentage', value: '', minOrder: '', maxUses: '' });
  };

  const toggleActive = (id: string) => {
    const updated = codes.map((c: any) => c.id === id ? { ...c, active: !c.active } : c);
    setCodes(updated);
    localStorage.setItem('veloure-discounts', JSON.stringify(updated));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-charcoal">{t('manageDiscounts')}</h1>
        <button onClick={() => setShowForm(true)} className="px-4 py-2.5 bg-gold text-white rounded-xl text-sm font-medium flex items-center gap-2">
          <Plus size={16} /> {lang === 'ar' ? 'كود جديد' : 'New Code'}
        </button>
      </div>

      {/* Codes List */}
      <div className="space-y-3">
        {codes.map((code: any) => (
          <div key={code.id} className="bg-white rounded-xl border border-cream-dark/30 p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-charcoal">{code.code}</p>
              <p className="text-xs text-gray-500">
                {code.type === 'percentage' ? `${code.value}%` : `${code.value} SAR`}
                {code.minOrder ? ` • Min: ${code.minOrder}` : ''} • {lang === 'ar' ? 'استخدم' : 'Used'}: {code.usedCount}
              </p>
            </div>
            <button onClick={() => toggleActive(code.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${code.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
              {code.active ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'معطل' : 'Inactive')}
            </button>
          </div>
        ))}
        {codes.length === 0 && <div className="text-center py-12 text-gray-400">{lang === 'ar' ? 'لا توجد أكواد' : 'No codes'}</div>}
      </div>

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scaleIn">
            <h3 className="font-heading text-lg font-bold mb-4">{lang === 'ar' ? 'إنشاء كود خصم' : 'Create Discount Code'}</h3>
            <div className="space-y-3">
              <input type="text" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))}
                placeholder="Code" className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm uppercase" />
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm">
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
              <input type="number" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))}
                placeholder="Value" className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
              <input type="number" value={form.minOrder} onChange={e => setForm(p => ({ ...p, minOrder: e.target.value }))}
                placeholder="Min Order (optional)" className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
              <input type="number" value={form.maxUses} onChange={e => setForm(p => ({ ...p, maxUses: e.target.value }))}
                placeholder="Max Uses (optional)" className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowForm(false)} className="flex-1 py-3 border border-cream-dark rounded-xl text-sm">{t('cancel')}</button>
              <button onClick={handleCreate} className="flex-1 py-3 bg-gold text-white rounded-xl text-sm">{t('save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== HOMEPAGE TAB =====
function HomepageTab() {
  const { lang } = useApp();
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-6">{lang === 'ar' ? 'إدارة الصفحة الرئيسية' : 'Homepage Manager'}</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { title: lang === 'ar' ? 'البانر الرئيسي' : 'Hero Banner', desc: lang === 'ar' ? 'تعديل الصور والنصوص' : 'Edit images and text', icon: '🖼️' },
          { title: lang === 'ar' ? 'المنتجات المميزة' : 'Featured Products', desc: lang === 'ar' ? 'اختيار المنتجات المميزة' : 'Select featured products', icon: '⭐' },
          { title: lang === 'ar' ? 'الأقسام' : 'Sections', desc: lang === 'ar' ? 'ترتيب وإدارة الأقسام' : 'Arrange and manage sections', icon: '📐' },
          { title: lang === 'ar' ? 'الإعلانات' : 'Promotions', desc: lang === 'ar' ? 'إدارة البانرات الترويجية' : 'Manage promotional banners', icon: '📢' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-2xl border border-cream-dark/30 p-5 hover-lift cursor-pointer">
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-medium text-charcoal mb-1">{item.title}</h3>
            <p className="text-xs text-gray-500">{item.desc}</p>
            <button className="mt-3 text-xs text-gold font-medium flex items-center gap-1">
              {lang === 'ar' ? 'تعديل' : 'Edit'} <ChevronRight size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== SETTINGS TAB =====
function SettingsTab() {
  const { lang } = useApp();
  const [saved, setSaved] = useState(false);
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-6">{lang === 'ar' ? 'الإعدادات' : 'Settings'}</h1>
      <div className="space-y-6 max-w-2xl">
        <div className="bg-white rounded-2xl border border-cream-dark/30 p-5">
          <h3 className="font-medium text-charcoal mb-4">{lang === 'ar' ? 'معلومات المتجر' : 'Store Information'}</h3>
          <div className="space-y-3">
            <input type="text" defaultValue="Velouré" placeholder={lang === 'ar' ? 'اسم المتجر' : 'Store Name'}
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            <input type="email" defaultValue="hello@veloure.com" placeholder="Email"
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            <input type="tel" defaultValue="+966 50 000 0000" placeholder="Phone"
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-cream-dark/30 p-5">
          <h3 className="font-medium text-charcoal mb-4">{lang === 'ar' ? 'إعدادات الشحن' : 'Shipping Settings'}</h3>
          <div className="space-y-3">
            <input type="number" defaultValue={500} placeholder={lang === 'ar' ? 'حد الشحن المجاني' : 'Free shipping threshold'}
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
            <input type="number" defaultValue={50} placeholder={lang === 'ar' ? 'تكلفة الشحن الافتراضية' : 'Default shipping cost'}
              className="w-full px-4 py-3 bg-cream/30 rounded-xl border border-cream-dark text-sm" />
          </div>
        </div>

        <button onClick={handleSave}
          className="w-full py-3 bg-gold text-white rounded-xl text-sm font-medium hover:bg-gold-dark transition-colors">
          {saved ? '✓ ' + (lang === 'ar' ? 'تم الحفظ' : 'Saved') : (lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings')}
        </button>
      </div>
    </div>
  );
}
