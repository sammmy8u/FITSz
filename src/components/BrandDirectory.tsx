import React, { useState } from 'react';
import {
  MapPin,
  Search,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Phone,
  Mail,
  Instagram,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Brand } from '../types';
import { VerifiedBadge } from './VerifiedBadge';
import { BrandRail } from './BrandRail';

export const BrandDirectory: React.FC = () => {
  const {
    brands,
    selectedBrand,
    setSelectedBrand,
    products,
    setSelectedProduct,
    setActiveView,
  } = useStore();

  const [tierFilter, setTierFilter] = useState<'all' | 'established' | 'upcoming' | 'atelier'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Inside a brand's shop, pieces hang on a clothes rail by default; shoppers can switch to a grid
  const [shopView, setShopView] = useState<'rail' | 'grid'>('rail');

  // If a brand is selected, display that brand's detail page
  if (selectedBrand) {
    const brandProducts = products.filter((p) => p.brandId === selectedBrand.id);

    const formatPrice = (amount: number) => {
      return '₦' + new Intl.NumberFormat('en-NG').format(amount);
    };

    return (
      <div className="relative z-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        {/* Back Link */}
        <button
          onClick={() => setSelectedBrand(null)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37] hover:text-[#E8CB7A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Nigerian Brands</span>
        </button>

        {/* Brand Banner Header & Profile */}
        <div className="glass-card rounded-[32px] overflow-hidden border-[#D4AF37]/35 shadow-2xl">
          {/* Banner */}
          <div className="relative h-56 sm:h-72 bg-gradient-to-tr from-[#3B0A17] via-[#5E1226] to-[#0A0506] overflow-hidden">
            {selectedBrand.bannerUrl && (
              <img
                src={selectedBrand.bannerUrl}
                alt={selectedBrand.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-60"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506] via-[#0A0506]/40 to-transparent" />

            {/* Verified Partner Top Badge */}
            {selectedBrand.verified && (
              <div className="absolute top-4 right-4 glass-pill px-3.5 py-1.5 border-[#D4AF37]/40 shadow-lg">
                <VerifiedBadge />
              </div>
            )}
          </div>

          {/* Brand Profile Details Strip */}
          <div className="px-6 sm:px-10 pb-8 relative -mt-16 sm:-mt-20 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="flex items-end gap-5">
                {/* Round Logo with Gold Ring */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-[#D4AF37] ring-4 ring-[#0A0506] overflow-hidden bg-[#1E080F] shrink-0 shadow-2xl flex items-center justify-center">
                  {selectedBrand.logoUrl ? (
                    <img
                      src={selectedBrand.logoUrl}
                      alt={selectedBrand.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-serif font-bold text-2xl text-[#D4AF37]">
                      {selectedBrand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="space-y-1 pb-1">
                  <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
                    {selectedBrand.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#D4AF37] font-semibold">
                    {selectedBrand.tagline}
                  </p>
                </div>
              </div>

              {/* Location & Metadata */}
              <div className="flex items-center gap-3 text-xs text-[#CDBBA8]">
                <div className="glass-pill px-3 py-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{selectedBrand.location}, {selectedBrand.state}</span>
                </div>
                <div className="glass-pill px-3 py-1.5">
                  <span>Est. {selectedBrand.foundedYear}</span>
                </div>
              </div>
            </div>

            {/* Bio & Aesthetic */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <h4 className="eyebrow-label text-xs">Atelier Bio</h4>
                <p className="text-sm text-[#CDBBA8] leading-relaxed">
                  {selectedBrand.bio}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="eyebrow-label text-xs">Brand Aesthetic</h4>
                <p className="text-xs text-[#F4EBDD] font-medium">
                  {selectedBrand.aesthetic}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedBrand.categories.map((c) => (
                    <span key={c} className="glass-pill px-2.5 py-0.5 text-[10px] text-[#E8CB7A]">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Brand's shop: clothes rail (default) or grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
              Drops by {selectedBrand.name} ({brandProducts.length})
            </h2>

            {brandProducts.length > 0 && (
              <div
                role="group"
                aria-label="Shop view"
                className="glass-pill p-1 inline-flex items-center gap-1 shrink-0"
              >
                {(['rail', 'grid'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setShopView(v)}
                    aria-pressed={shopView === v}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all min-h-[32px] ${
                      shopView === v
                        ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                        : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
                    }`}
                  >
                    {v === 'rail' ? 'Rail' : 'Grid'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {brandProducts.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-[28px] border-[#D4AF37]/25 text-[#CDBBA8]">
              No active drops currently listed for this brand.
            </div>
          ) : shopView === 'rail' ? (
            <BrandRail key={selectedBrand.id} brand={selectedBrand} products={brandProducts} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {brandProducts.map((product) => (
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
                    <div className="eyebrow-label text-[10px] text-[#D4AF37] mb-2 truncate">
                      {product.category}
                    </div>

                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1E080F]/40 border border-white/5 mb-3 group-hover:shadow-lg transition-shadow">
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] uppercase tracking-wider text-[#CDBBA8] font-medium truncate">
                        {product.brandName}
                      </div>
                      <h4 className="text-sm sm:text-base font-serif font-bold text-[#F4EBDD] line-clamp-1 group-hover:text-[#E8CB7A] transition-colors">
                        {product.title}
                      </h4>
                    </div>
                  </div>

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
        </div>
      </div>
    );
  }

  // Otherwise, display the Brand Directory Grid
  const filteredBrands = brands.filter((brand) => {
    if (brand.suspended) return false;
    if (tierFilter !== 'all' && brand.tier !== tierFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        brand.name.toLowerCase().includes(q) ||
        brand.tagline.toLowerCase().includes(q) ||
        brand.location.toLowerCase().includes(q) ||
        brand.aesthetic.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="relative z-10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Directory Title */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 glass-pill px-4 py-1.5 border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
          <span>Official Nigerian Brands Directory</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#F4EBDD]">
          Discover Nigerian Fashion Labels
        </h1>

        <p className="text-xs sm:text-sm text-[#CDBBA8]">
          Explore verified designers spanning pioneer Lagos streetwear, underground Surulere collectives,
          and traditional Yoruba indigo resist ateliers.
        </p>
      </div>

      {/* Search Bar at the Top */}
      <div className="max-w-2xl mx-auto w-full space-y-2">
        <div className="relative glass-card p-2 sm:p-2.5 rounded-full border-[#D4AF37]/35 shadow-xl flex items-center gap-3 transition-all duration-300 focus-within:border-[#D4AF37] focus-within:shadow-[0_0_25px_rgba(212,175,55,0.2)]">
          <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0 ml-1">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search Nigerian brands by name (e.g. Severe Nature, WAF, Ashluxe)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 text-xs sm:text-sm font-medium focus:outline-none pr-1"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="w-8 h-8 rounded-full glass-pill border-white/10 flex items-center justify-center text-[#CDBBA8] hover:text-[#F4EBDD] hover:border-[#D4AF37]/50 transition-colors mr-1 shrink-0"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="flex items-center justify-between px-4 text-xs text-[#CDBBA8]">
            <span>
              Showing <strong className="text-[#E8CB7A]">{filteredBrands.length}</strong> {filteredBrands.length === 1 ? 'brand' : 'brands'} matching "{searchQuery}"
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#D4AF37] hover:text-[#E8CB7A] underline transition-colors"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Tier Filter Bar */}
      <div className="glass-card p-3 sm:p-4 rounded-[28px] border-[#D4AF37]/30 flex items-center justify-center overflow-x-auto">
        <div className="flex items-center gap-2 overflow-x-auto text-xs scrollbar-none py-0.5">
          <button
            onClick={() => setTierFilter('all')}
            className={`px-4 py-2 rounded-full font-bold transition-all min-h-[38px] whitespace-nowrap ${
              tierFilter === 'all'
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            All Brands ({brands.filter((b) => !b.suspended).length})
          </button>
          <button
            onClick={() => setTierFilter('established')}
            className={`px-4 py-2 rounded-full font-bold transition-all min-h-[38px] whitespace-nowrap ${
              tierFilter === 'established'
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            Established Vanguard
          </button>
          <button
            onClick={() => setTierFilter('upcoming')}
            className={`px-4 py-2 rounded-full font-bold transition-all min-h-[38px] whitespace-nowrap ${
              tierFilter === 'upcoming'
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            Rising & Upcoming
          </button>
          <button
            onClick={() => setTierFilter('atelier')}
            className={`px-4 py-2 rounded-full font-bold transition-all min-h-[38px] whitespace-nowrap ${
              tierFilter === 'atelier'
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            Handcrafted Atelier
          </button>
        </div>
      </div>

      {/* Grid of Featured-Style Brand Cards or Empty State */}
      {filteredBrands.length === 0 ? (
        <div className="glass-card p-10 sm:p-14 text-center rounded-[32px] border-[#D4AF37]/25 space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center mx-auto text-[#D4AF37]">
            <Search className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-lg text-[#F4EBDD]">No brands found</h3>
            <p className="text-xs text-[#CDBBA8]">
              {searchQuery.trim()
                ? `We couldn't find any Nigerian fashion labels matching "${searchQuery}".`
                : 'No brands currently match the selected tier.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTierFilter('all');
            }}
            className="btn-gold px-6 py-2.5 text-xs font-bold"
          >
            Reset search & filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {filteredBrands.map((brand) => (
          <div
            key={brand.id}
            className="glass-card rounded-[28px] overflow-hidden border-[#D4AF37]/30 flex flex-col justify-between group hover:border-[#D4AF37]/70 transition-all duration-300"
          >
            {/* Banner with Round Logo */}
            <div className="relative h-44 bg-gradient-to-tr from-[#3B0A17] via-[#5E1226] to-[#0A0506] overflow-hidden">
              {brand.bannerUrl && (
                <img
                  src={brand.bannerUrl}
                  alt={brand.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506] via-transparent to-transparent" />

              {/* Verified Partner Badge */}
              {brand.verified && (
                <div className="absolute top-3 right-3 glass-pill px-2.5 py-1 border-[#D4AF37]/40 shadow-md">
                  <VerifiedBadge size="sm" />
                </div>
              )}

              {/* Round Logo with Gold Ring */}
              <div className="absolute -bottom-5 left-6">
                <div className="w-16 h-16 rounded-full border-2 border-[#D4AF37] ring-4 ring-[#0A0506] overflow-hidden bg-[#1E080F] flex items-center justify-center shadow-2xl">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-serif font-bold text-[#D4AF37] text-lg">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Brand Content */}
            <div className="p-6 pt-9 space-y-3.5 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                <h3 className="text-xl font-serif font-bold text-[#F4EBDD] group-hover:text-[#E8CB7A] transition-colors">
                  {brand.name}
                </h3>
                <span className="text-xs font-semibold text-[#D4AF37] block">
                  {brand.tagline}
                </span>
                <p className="text-xs text-[#CDBBA8] line-clamp-2 leading-relaxed">
                  {brand.bio}
                </p>
              </div>

              {/* Location & View Brand Link */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#CDBBA8]">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{brand.location}, {brand.state}</span>
                  </span>
                  <span>Est. {brand.foundedYear}</span>
                </div>

                <button
                  onClick={() => setSelectedBrand(brand)}
                  className="btn-glass w-full py-2.5 text-xs font-bold gap-2 text-[#E8CB7A] border-[#D4AF37]/50 hover:border-[#D4AF37]"
                >
                  <span>View Brand Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
