import React, { useState } from 'react';
import {
  SlidersHorizontal,
  X,
  Search,
  Check,
  ChevronDown,
  ArrowUpDown,
  Tag,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory, Product, StockStatus } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

const CATEGORIES_LIST: ProductCategory[] = [
  'Polo Shirts',
  'Henleys',
  'Basic Tops',
  'Tank Tops',
  'Joggers',
  'Sweatpants',
  'Hoodies',
  'Belts',
  'Caps',
  'Jackets & Outerwear',
  'Native & Adire Fusion',
  'Footwear & Slides',
];

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'];

const AVAILABLE_COLORS = [
  { name: 'Black', hex: '#0A0506' },
  { name: 'Burgundy', hex: '#5E1226' },
  { name: 'Gold', hex: '#D4AF37' },
  { name: 'Navy', hex: '#0D1E3A' },
  { name: 'Cream / Sand', hex: '#F4EBDD' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Olive / Green', hex: '#2D6A4F' },
  { name: 'Grey', hex: '#64748B' },
];

export const BuyerCatalog: React.FC = () => {
  const {
    filteredProducts,
    filters,
    setFilters,
    resetFilters,
    brands,
    setSelectedProduct,
    setSelectedBrand,
    setActiveView,
  } = useStore();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Category toggle helper
  const toggleCategory = (cat: ProductCategory) => {
    setFilters((prev) => {
      const cats = prev.categories || [];
      const exists = cats.includes(cat);
      if (exists) {
        return { ...prev, categories: cats.filter((c) => c !== cat) };
      } else {
        return { ...prev, categories: [...cats, cat] };
      }
    });
  };

  // Size toggle helper
  const toggleSize = (size: string) => {
    setFilters((prev) => {
      const szs = prev.sizes || [];
      const exists = szs.includes(size);
      if (exists) {
        return { ...prev, sizes: szs.filter((s) => s !== size) };
      } else {
        return { ...prev, sizes: [...szs, size] };
      }
    });
  };

  // Color toggle helper
  const toggleColor = (colorName: string) => {
    setFilters((prev) => {
      const cls = prev.colors || [];
      const exists = cls.includes(colorName);
      if (exists) {
        return { ...prev, colors: cls.filter((c) => c !== colorName) };
      } else {
        return { ...prev, colors: [...cls, colorName] };
      }
    });
  };

  // Brand toggle helper
  const toggleBrand = (brandId: string) => {
    setFilters((prev) => {
      const bIds = prev.brandIds || [];
      const exists = bIds.includes(brandId);
      if (exists) {
        return { ...prev, brandIds: bIds.filter((b) => b !== brandId) };
      } else {
        return { ...prev, brandIds: [...bIds, brandId] };
      }
    });
  };

  // Stock status toggle
  const toggleStockStatus = (status: StockStatus) => {
    setFilters((prev) => {
      const st = prev.stockStatus || [];
      const exists = st.includes(status);
      if (exists) {
        return { ...prev, stockStatus: st.filter((s) => s !== status) };
      } else {
        return { ...prev, stockStatus: [...st, status] };
      }
    });
  };

  const activeFilterCount =
    (filters?.categories?.length || 0) +
    (filters?.sizes?.length || 0) +
    (filters?.colors?.length || 0) +
    (filters?.brandIds?.length || 0) +
    (filters?.stockStatus?.length || 0) +
    (filters?.search ? 1 : 0) +
    ((filters?.maxPrice ?? 200000) < 200000 || (filters?.minPrice ?? 0) > 0 ? 1 : 0);

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  // Reusable Filter Content (Used in sidebar on desktop & bottom sheet on mobile)
  const FilterContent = () => (
    <div className="space-y-6 text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <span className="eyebrow-label text-xs">Filter Catalog</span>
        {activeFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-[11px] text-[#D4AF37] hover:text-[#E8CB7A] font-semibold underline"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#F4EBDD] block">
          Categories
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES_LIST.map((cat) => {
            const isSelected = filters.categories?.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                aria-pressed={isSelected}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] font-bold shadow-sm'
                    : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD] hover:border-[#D4AF37]/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors (swatch target 44px, circle 28px, gold ring when active) */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#F4EBDD] block">
          Color
        </label>
        <div className="flex flex-wrap gap-1">
          {AVAILABLE_COLORS.map((c) => {
            const isSelected = filters.colors?.includes(c.name);
            return (
              <button
                key={c.name}
                onClick={() => toggleColor(c.name)}
                className="swatch-target"
                aria-label={`Filter by color ${c.name}`}
                aria-pressed={isSelected}
              >
                <span
                  className={`swatch-circle ${isSelected ? 'active' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#F4EBDD] block">
          Size
        </label>
        <div className="flex flex-wrap gap-1.5">
          {AVAILABLE_SIZES.map((sz) => {
            const isSelected = filters.sizes?.includes(sz);
            return (
              <button
                key={sz}
                onClick={() => toggleSize(sz)}
                aria-pressed={isSelected}
                className={`min-w-[40px] h-[34px] px-3 rounded-full text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                    : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#F4EBDD]">
            Max Price: {formatPrice(filters.maxPrice || 200000)}
          </label>
        </div>
        <input
          type="range"
          min="10000"
          max="200000"
          step="5000"
          value={filters.maxPrice || 200000}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          className="w-full accent-[#D4AF37] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-[#CDBBA8]">
          <span>₦10,000</span>
          <span>₦200,000</span>
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#F4EBDD] block">
          Brands
        </label>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((b) => {
            const isSelected = filters.brandIds?.includes(b.id);
            return (
              <button
                key={b.id}
                onClick={() => toggleBrand(b.id)}
                className={`w-full text-left px-3 py-2 rounded-xl transition-colors flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F4EBDD]'
                    : 'hover:bg-white/5 text-[#CDBBA8]'
                }`}
              >
                <span className="truncate">{b.name}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stock Availability */}
      <div className="space-y-2.5 pt-2 border-t border-white/10">
        <label className="text-xs font-bold text-[#F4EBDD] block">
          Availability
        </label>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleStockStatus('in_stock')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filters.stockStatus?.includes('in_stock')
                ? 'bg-emerald-500/20 text-[#7FE0A8] border border-emerald-500/40'
                : 'glass-pill text-[#CDBBA8]'
            }`}
          >
            In stock only
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative z-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="eyebrow-label text-xs">Catalog</div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#F4EBDD]">
            All Nigerian Drops
          </h1>
          <p className="text-xs text-[#CDBBA8]">
            Showing {filteredProducts.length} verified pieces across Nigerian ateliers.
          </p>
        </div>

        {/* Sort & Mobile Filter Toggle */}
        <div className="flex items-center gap-3">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-glass px-4 py-2.5 text-xs font-bold gap-2 text-[#E8CB7A] border-[#D4AF37]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</span>
          </button>

          {/* Sort By Dropdown */}
          <div className="relative">
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as any,
                }))
              }
              className="glass-pill px-4 py-2.5 text-xs font-semibold text-[#F4EBDD] bg-[#0A0506]/80 border-[#D4AF37]/35 focus:outline-none focus:border-[#D4AF37] cursor-pointer pr-8 appearance-none"
            >
              <option value="newest" className="bg-[#0A0506] text-[#F4EBDD]">
                Sort: Newest Drops
              </option>
              <option value="price_low" className="bg-[#0A0506] text-[#F4EBDD]">
                Price: Low to High
              </option>
              <option value="price_high" className="bg-[#0A0506] text-[#F4EBDD]">
                Price: High to Low
              </option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Layout: Desktop Sidebar Filter + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filter Panel */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <div className="glass-card p-6 rounded-[28px] border-[#D4AF37]/30 shadow-xl">
            <FilterContent />
          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="lg:col-span-9 space-y-6">
          {/* Active Filter Tags */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-2">
              <span className="text-xs text-[#CDBBA8]">Active filters:</span>
              {filters.categories?.map((cat) => (
                <span
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className="glass-pill px-3 py-1 text-xs text-[#E8CB7A] border-[#D4AF37]/40 flex items-center gap-1.5 cursor-pointer hover:border-red-400"
                >
                  <span>{cat}</span>
                  <X className="w-3 h-3 text-[#D4AF37]" />
                </span>
              ))}
              {filters.sizes?.map((sz) => (
                <span
                  key={sz}
                  onClick={() => toggleSize(sz)}
                  className="glass-pill px-3 py-1 text-xs text-[#E8CB7A] border-[#D4AF37]/40 flex items-center gap-1.5 cursor-pointer hover:border-red-400"
                >
                  <span>Size: {sz}</span>
                  <X className="w-3 h-3 text-[#D4AF37]" />
                </span>
              ))}
              {filters.colors?.map((col) => (
                <span
                  key={col}
                  onClick={() => toggleColor(col)}
                  className="glass-pill px-3 py-1 text-xs text-[#E8CB7A] border-[#D4AF37]/40 flex items-center gap-1.5 cursor-pointer hover:border-red-400"
                >
                  <span>Color: {col}</span>
                  <X className="w-3 h-3 text-[#D4AF37]" />
                </span>
              ))}
              <button
                onClick={resetFilters}
                className="text-xs text-[#D4AF37] hover:underline font-semibold ml-2"
              >
                Clear all
              </button>
            </div>
          )}

          {/* One brand filtered: offer that brand's own shop (clothes rail) */}
          {filters?.brandIds?.length === 1 &&
            (() => {
              const only = brands.find((b) => b.id === filters.brandIds[0]);
              if (!only) return null;
              return (
                <div className="glass-card p-4 rounded-2xl border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-[#CDBBA8]">
                    You are looking at <span className="font-bold text-[#F4EBDD]">{only.name}</span>{' '}
                    only. Step into their shop to browse the full rail.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedBrand(only);
                      setActiveView('brands');
                    }}
                    className="btn-gold px-5 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap"
                  >
                    Open {only.name} shop
                  </button>
                </div>
              );
            })()}

          {/* Product Grid: 2 columns on mobile, 3 columns on desktop */}
          {filteredProducts.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-[32px] border-[#D4AF37]/25 space-y-4">
              <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#F4EBDD]">
                No matching drops found
              </h3>
              <p className="text-xs text-[#CDBBA8] max-w-sm mx-auto">
                Try widening your price range or clearing category filters to view more Nigerian streetwear pieces.
              </p>
              <button
                onClick={resetFilters}
                className="btn-gold px-6 py-2.5 text-xs font-bold uppercase min-h-[44px]"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="glass-card rounded-[24px] sm:rounded-[28px] overflow-hidden border-[#D4AF37]/25 hover:border-[#D4AF37]/65 transition-all duration-300 cursor-pointer flex flex-col justify-between group p-3.5 sm:p-4"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setSelectedProduct(product);
                  }}
                >
                  <div>
                    {/* Category tag */}
                    <div className="eyebrow-label text-[10px] text-[#D4AF37] mb-2 truncate">
                      {product.category}
                    </div>

                    {/* Product Image Stage */}
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1E080F]/40 border border-white/5 mb-3 group-hover:shadow-lg transition-shadow">
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Brand Name & Product Name */}
                    <div className="space-y-1">
                      <div className="text-[11px] uppercase tracking-wider text-[#CDBBA8] font-medium truncate">
                        {product.brandName}
                      </div>
                      <h4 className="text-sm sm:text-base font-serif font-bold text-[#F4EBDD] line-clamp-1 group-hover:text-[#E8CB7A] transition-colors">
                        {product.title}
                      </h4>
                    </div>
                  </div>

                  {/* Price & Stock Pill */}
                  <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="font-serif font-bold text-base sm:text-lg text-[#F4EBDD]">
                      {formatPrice(product.price)}
                    </span>
                    {product.stock_status === 'sold_out' ? (
                      <span className="stock-pill-out text-[10px]">Out of stock</span>
                    ) : (
                      <span className="stock-pill-in text-[10px]">In stock</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Glass Bottom Sheet for Filters */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#0A0506]/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileFiltersOpen(false)}
          />

          {/* Glass Bottom Sheet Container */}
          <div className="relative glass-surface rounded-t-[32px] p-6 border-t border-[#D4AF37]/40 shadow-2xl max-h-[85vh] overflow-y-auto space-y-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="eyebrow-label text-sm">Filter Drops</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD]"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <FilterContent />

            <div className="pt-4 border-t border-white/10 flex gap-3">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-gold flex-1 py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                Show Results ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
