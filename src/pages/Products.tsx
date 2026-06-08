import { useState, useMemo } from 'react';
import { useApp } from '../context';
import { ProductCard } from './Home';
import { categories } from '../data';
import { Filter, X, SlidersHorizontal } from 'lucide-react';

export default function ProductsPage() {
  const { products, t, lang, pageData } = useApp();
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(pageData?.category || '');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [sortBy, setSortBy] = useState('newest');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(pageData?.search || '');

  const allColors = useMemo(() => {
    const colorMap = new Map<string, { name: string; hex: string }>();
    products.forEach(p => p.colors.forEach(c => {
      const key = c.name.en;
      if (!colorMap.has(key)) colorMap.set(key, { name: c.name[lang], hex: c.hex });
    }));
    return Array.from(colorMap.values());
  }, [products, lang]);

  const filtered = useMemo(() => {
    let result = [...products];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.name.ar.includes(q) || p.name.en.toLowerCase().includes(q) || p.tags.some(tag => tag.toLowerCase().includes(q)));
    }
    if (selectedCategory) result = result.filter(p => p.category === selectedCategory);
    if (pageData?.filter === 'featured') result = result.filter(p => p.featured);
    if (pageData?.filter === 'bestseller') result = result.filter(p => p.bestseller);
    if (selectedSizes.length > 0) result = result.filter(p => p.sizes.some(s => selectedSizes.includes(s)));
    if (selectedColors.length > 0) result = result.filter(p => p.colors.some(c => selectedColors.includes(c.name.en)));
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    switch (sortBy) {
      case 'price_low': return result.sort((a, b) => a.price - b.price);
      case 'price_high': return result.sort((a, b) => b.price - a.price);
      case 'newest': return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'bestselling': return result.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));
      default: return result;
    }
  }, [products, selectedCategory, selectedSizes, selectedColors, priceRange, sortBy, searchQuery, pageData]);

  const toggleColor = (color: string) => setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  const clearAll = () => { setSelectedCategory(''); setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 2000]); setSearchQuery(''); };

  const activeFilterCount = (selectedCategory ? 1 : 0) + selectedSizes.length + selectedColors.length + (priceRange[0] > 0 || priceRange[1] < 2000 ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-charcoal">
            {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name[lang] : pageData?.filter === 'featured' ? t('featuredProducts') : pageData?.filter === 'bestseller' ? t('bestSellers') : t('allProducts')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{filtered.length} {t('results')}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('search')} className="px-4 py-2.5 bg-cream/50 rounded-xl border border-cream-dark text-sm w-48 lg:w-64" />
          {/* Sort */}
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="px-4 py-2.5 bg-cream/50 rounded-xl border border-cream-dark text-sm appearance-none cursor-pointer">
            <option value="newest">{lang === 'ar' ? 'الأحدث' : 'Newest'}</option>
            <option value="price_low">{lang === 'ar' ? 'السعر: الأقل' : 'Price: Low'}</option>
            <option value="price_high">{lang === 'ar' ? 'السعر: الأعلى' : 'Price: High'}</option>
            <option value="bestselling">{lang === 'ar' ? 'الأكثر مبيعاً' : 'Best Selling'}</option>
          </select>
          {/* Filter Toggle */}
          <button onClick={() => setShowFilters(!showFilters)}
            className={`lg:hidden p-2.5 rounded-xl border transition-colors ${showFilters ? 'bg-gold text-white border-gold' : 'border-cream-dark'}`}>
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* ===== SIDEBAR FILTERS ===== */}
        <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/50 lg:relative lg:bg-transparent' : 'hidden lg:block'} lg:w-64 flex-shrink-0`}>
          <div className={`${showFilters ? 'absolute top-0 h-full w-80 bg-ivory p-6 overflow-y-auto' : ''} lg:relative lg:w-auto lg:p-0`}>
            {showFilters && (
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <h3 className="font-heading text-lg font-bold">{t('filterBy')}</h3>
                <button onClick={() => setShowFilters(false)}><X size={24} /></button>
              </div>
            )}

            {/* Clear Filters */}
            {activeFilterCount > 0 && (
              <button onClick={clearAll} className="w-full py-2 text-sm text-gold hover:text-gold-dark transition-colors mb-4 flex items-center justify-center gap-1">
                <X size={14} /> {t('clearFilters')} ({activeFilterCount})
              </button>
            )}

            {/* Categories */}
            <div className="mb-6">
              <h4 className="font-medium text-sm text-charcoal mb-3 flex items-center gap-2">
                <Filter size={14} /> {t('categories')}
              </h4>
              <div className="space-y-1">
                <button onClick={() => setSelectedCategory('')}
                  className={`w-full text-start px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCategory ? 'bg-gold/10 text-gold font-medium' : 'hover:bg-cream'}`}>
                  {t('allProducts')}
                </button>
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                    className={`w-full text-start px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === cat.id ? 'bg-gold/10 text-gold font-medium' : 'hover:bg-cream'}`}>
                    {cat.name[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <h4 className="font-medium text-sm text-charcoal mb-3">{t('priceRange')}</h4>
              <div className="flex gap-3 items-center">
                <input type="number" value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])}
                  className="w-full px-3 py-2 bg-cream/50 rounded-lg border border-cream-dark text-sm" placeholder="Min" />
                <span className="text-gray-400">-</span>
                <input type="number" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-full px-3 py-2 bg-cream/50 rounded-lg border border-cream-dark text-sm" placeholder="Max" />
              </div>
            </div>

            {/* Colors */}
            <div className="mb-6">
              <h4 className="font-medium text-sm text-charcoal mb-3">{t('color')}</h4>
              <div className="flex flex-wrap gap-2">
                {allColors.map(color => (
                  <button key={color.hex} onClick={() => toggleColor(color.name)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColors.includes(color.name) ? 'border-gold scale-110' : 'border-gray-200'}`}
                    style={{ backgroundColor: color.hex }} title={color.name} />
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="mb-6">
              <h4 className="font-medium text-sm text-charcoal mb-3">{t('status')}</h4>
              <div className="space-y-2">
                {['available', 'coming_soon'].map(status => (
                  <label key={status} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-gold rounded" />
                    {status === 'available' ? t('available') : t('comingSoon')}
                  </label>
                ))}
              </div>
            </div>

            {showFilters && (
              <button onClick={() => setShowFilters(false)}
                className="w-full py-3 bg-gold text-white rounded-xl text-sm font-medium lg:hidden">
                {lang === 'ar' ? 'عرض النتائج' : 'Show Results'} ({filtered.length})
              </button>
            )}
          </div>
        </aside>

        {/* ===== PRODUCTS GRID ===== */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-heading text-xl font-bold text-charcoal mb-2">{t('noProducts')}</h3>
              <p className="text-sm text-gray-500 mb-6">{lang === 'ar' ? 'جربي تغيير الفلاتر' : 'Try changing the filters'}</p>
              <button onClick={clearAll} className="px-6 py-2.5 bg-gold text-white rounded-xl text-sm font-medium">{t('clearFilters')}</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </div>
      </div>

      <div className="h-20 lg:h-8" />
    </div>
  );
}
