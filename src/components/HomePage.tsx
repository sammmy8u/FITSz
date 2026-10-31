import React, { useState } from 'react';
import {
  ArrowRight,
  MessageCircle,
  Sparkles,
  ShoppingBag,
  Store,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory, Product, Brand } from '../types';
import { VerifiedBadge } from './VerifiedBadge';
import { WhyShopSection } from './WhyShopSection';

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

export const HomePage: React.FC = () => {
  const {
    products,
    brands,
    setFilters,
    setActiveView,
    setSelectedBrand,
    setSelectedProduct,
    setIsOrderModalOpen,
    openAuthModal,
    currentUser,
  } = useStore();

  // Find the newest real product from the database for the hero spotlight
  const newestProduct: Product = products[0];
  const heroBrand = brands.find((b) => b.id === newestProduct?.brandId) || brands[0];

  // Interactive states for Hero Product Card
  const [heroSelectedColor, setHeroSelectedColor] = useState(
    newestProduct?.colors?.[0]?.name || 'Standard'
  );
  const [heroSelectedSize, setHeroSelectedSize] = useState(
    newestProduct?.sizes?.[2] || newestProduct?.sizes?.[0] || 'L'
  );

  // Featured brands (not suspended)
  const featuredBrands = brands.filter((b) => b.featured && !b.suspended);

  // Newest real products for "Fresh fits on the rail" (up to 4 or 8)
  const freshProducts = products.slice(0, 8);

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  const handleCategoryClick = (cat: ProductCategory | 'All') => {
    if (cat === 'All') {
      setFilters((prev) => ({ ...prev, categories: [] }));
    } else {
      setFilters((prev) => ({ ...prev, categories: [cat] }));
    }
    setActiveView('catalog');
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroOrderClick = () => {
    if (!newestProduct) return;
    setSelectedProduct(newestProduct);
    if (!currentUser) {
      openAuthModal('signin', 'Please sign in or create an account to proceed with direct order checkout.', () => {
        setIsOrderModalOpen(true);
      });
    } else {
      setIsOrderModalOpen(true);
    }
  };

  return (
    <div className="relative z-10 space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="pt-6 sm:pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-left">
            {/* Eyebrow Chip */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill border-[#D4AF37]/35 text-[#D4AF37] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] shrink-0" />
              <span className="eyebrow-label text-[11px] sm:text-xs">
                Nigeria's fashion marketplace
              </span>
            </div>

            {/* H1 Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-[#F4EBDD] leading-[1.08] text-balance">
              Every Nigerian brand.{' '}
              <span className="block italic text-[#D4AF37] font-serif font-bold">
                One wardrobe.
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-[#CDBBA8] max-w-xl font-normal leading-relaxed">
              Discover streetwear and fashion from Nigerian brands, established
              and upcoming, and order straight from the brand.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <button
                onClick={() => setActiveView('catalog')}
                className="btn-gold px-8 py-3.5 text-sm sm:text-base font-bold min-h-[52px] gap-2 tracking-wide shadow-xl shadow-[#D4AF37]/25"
              >
                <span>Shop the catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (currentUser?.role === 'vendor') {
                    setActiveView('vendor_dashboard');
                  } else {
                    openAuthModal('signup', 'Open your brand studio on FITSz to showcase and sell your pieces.');
                  }
                }}
                className="btn-glass px-8 py-3.5 text-sm sm:text-base font-semibold min-h-[52px] tracking-wide"
              >
                Open your studio
              </button>
            </div>

            {/* Three Glass Stat Tiles */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-4 sm:pt-6 max-w-lg">
              <div className="glass-card p-3.5 sm:p-4 text-center rounded-2xl border-[#D4AF37]/25">
                <div className="text-xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
                  13+
                </div>
                <div className="text-[11px] sm:text-xs text-[#CDBBA8] font-medium mt-0.5">
                  Categories
                </div>
              </div>

              <div className="glass-card p-3.5 sm:p-4 text-center rounded-2xl border-[#D4AF37]/25">
                <div className="text-xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
                  S–XXL
                </div>
                <div className="text-[11px] sm:text-xs text-[#CDBBA8] font-medium mt-0.5">
                  Size range
                </div>
              </div>

              <div className="glass-card p-3.5 sm:p-4 text-center rounded-2xl border-[#D4AF37]/25">
                <div className="text-xl sm:text-3xl font-serif font-bold text-[#D4AF37]">
                  ₦
                </div>
                <div className="text-[11px] sm:text-xs text-[#CDBBA8] font-medium mt-0.5">
                  Priced in naira
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Spotlight Product Card (matching PDF layout) */}
          <div className="lg:col-span-5 flex justify-center">
            {newestProduct && (
              <div className="glass-card w-full max-w-md p-5 sm:p-6 rounded-[32px] border border-[#D4AF37]/35 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-[#D4AF37]/60">
                {/* Floating Verified Badge */}
                <div className="flex items-center justify-between mb-4">
                  {heroBrand?.verified ? (
                    <div className="glass-pill px-3 py-1 border-[#D4AF37]/35 inline-flex items-center">
                      <VerifiedBadge />
                    </div>
                  ) : (
                    <span className="text-xs text-[#CDBBA8]">Verified Designer Drop</span>
                  )}
                  <span className="text-xs text-[#E8CB7A] font-semibold tracking-wider uppercase">
                    New Season
                  </span>
                </div>

                {/* Product Image Stage */}
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#1E080F]/50 border border-white/10 group mb-5">
                  <img
                    src={newestProduct.images[0]}
                    alt={newestProduct.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506]/80 via-transparent to-transparent pointer-events-none" />

                  {/* Floating Category tag */}
                  <div className="absolute bottom-3 left-3 glass-pill px-2.5 py-0.5 text-[10px] font-bold text-[#E8CB7A] tracking-wider uppercase">
                    {newestProduct.category}
                  </div>
                </div>

                {/* Brand & Product Title */}
                <div className="space-y-1 mb-4">
                  <div className="eyebrow-label text-[11px] text-[#D4AF37]">
                    {newestProduct.brandName}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD] leading-snug">
                    {newestProduct.title}
                  </h3>
                </div>

                {/* Colour Swatches (44px tap target, 28px circle, gold ring on selected) */}
                <div className="mb-4">
                  <span className="text-xs text-[#CDBBA8] block mb-1.5 font-medium">
                    Available Colors
                  </span>
                  <div className="flex items-center gap-1">
                    {newestProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setHeroSelectedColor(c.name)}
                        className="swatch-target"
                        aria-label={`Select color ${c.name}`}
                        aria-pressed={heroSelectedColor === c.name}
                      >
                        <span
                          className={`swatch-circle ${
                            heroSelectedColor === c.name ? 'active' : ''
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Pills (glass pill, gold fill when selected, aria-pressed) */}
                <div className="mb-5">
                  <span className="text-xs text-[#CDBBA8] block mb-2 font-medium">
                    Size
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                      const isSelected = heroSelectedSize === sz;
                      const isAvailable = newestProduct.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          disabled={!isAvailable}
                          onClick={() => setHeroSelectedSize(sz)}
                          aria-pressed={isSelected}
                          className={`min-w-[44px] h-[36px] px-3.5 rounded-full text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-md shadow-[#D4AF37]/30 scale-105'
                              : isAvailable
                              ? 'glass-pill text-[#F4EBDD] hover:border-[#D4AF37]/60'
                              : 'opacity-30 border border-white/5 text-[#CDBBA8] cursor-not-allowed'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price and Stock Status Pill */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10 mb-5">
                  <div className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EBDD]">
                    {formatPrice(newestProduct.price)}
                  </div>
                  <div>
                    {newestProduct.stock_status === 'sold_out' ? (
                      <span className="stock-pill-out">Out of stock</span>
                    ) : (
                      <span className="stock-pill-in">In stock</span>
                    )}
                  </div>
                </div>

                {/* Full-width "Message Brand to Order" Button */}
                <button
                  onClick={handleHeroOrderClick}
                  className="btn-gold w-full py-3.5 text-sm font-bold min-h-[48px] gap-2 tracking-wide uppercase shadow-lg shadow-[#D4AF37]/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message Brand to Order</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. CATEGORY GLASS BAR */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="glass-card p-4 sm:p-6 rounded-[28px] border-[#D4AF37]/30 shadow-xl space-y-3.5">
          <div className="eyebrow-label text-xs">
            Shop by category
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none text-xs font-semibold">
            {/* "All" chip in gold fill */}
            <button
              onClick={() => handleCategoryClick('All')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] font-bold shadow-md shadow-[#D4AF37]/20 whitespace-nowrap min-h-[40px] shrink-0"
            >
              All
            </button>

            {/* Existing categories as glass chips */}
            {CATEGORIES_LIST.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                className="btn-glass px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap min-h-[40px] shrink-0 border-[#D4AF37]/30 text-[#F4EBDD] hover:text-[#E8CB7A]"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED BRANDS (hide whole section if none are featured) */}
      {featuredBrands.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="space-y-1.5">
            <div className="eyebrow-label text-xs">
              Hand-picked
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
              Featured brands
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredBrands.map((brand) => (
              <div
                key={brand.id}
                className="glass-card rounded-[28px] overflow-hidden border-[#D4AF37]/30 flex flex-col justify-between group hover:border-[#D4AF37]/70 transition-all duration-300"
              >
                {/* Gradient Banner Header */}
                <div className="relative h-40 bg-gradient-to-tr from-[#3B0A17] via-[#5E1226] to-[#0A0506] overflow-hidden">
                  {brand.bannerUrl && (
                    <img
                      src={brand.bannerUrl}
                      alt={brand.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506] via-transparent to-transparent" />

                  {/* Featured Pill */}
                  <div className="absolute top-3 left-3 glass-pill px-3 py-1 text-[10px] font-bold tracking-widest text-[#E8CB7A] uppercase border-[#D4AF37]/40">
                    Featured
                  </div>

                  {/* Round Logo with Gold Ring */}
                  <div className="absolute -bottom-5 left-6">
                    <div className="w-14 h-14 rounded-full border-2 border-[#D4AF37] ring-4 ring-[#0A0506] overflow-hidden bg-[#1E080F] flex items-center justify-center shadow-xl">
                      {brand.logoUrl ? (
                        <img
                          src={brand.logoUrl}
                          alt={brand.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-serif font-bold text-[#D4AF37] text-base">
                          {brand.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Brand Info & Link */}
                <div className="p-6 pt-8 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-serif font-bold text-[#F4EBDD] group-hover:text-[#E8CB7A] transition-colors">
                        {brand.name}
                      </h3>
                    </div>

                    {brand.verified && <VerifiedBadge size="sm" />}

                    <p className="text-xs text-[#CDBBA8] line-clamp-2 leading-relaxed">
                      {brand.tagline || brand.bio || 'Streetwear from Nigeria.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <button
                      onClick={() => {
                        // Step into the brand's own shop (clothes rail), not the mixed catalog
                        setSelectedBrand(brand);
                        setActiveView('brands');
                      }}
                      className="text-xs font-bold text-[#D4AF37] hover:text-[#E8CB7A] inline-flex items-center gap-1.5 transition-colors group/btn"
                    >
                      <span>View brand</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. FRESH FITS ON THE RAIL */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-1.5">
            <div className="eyebrow-label text-xs">
              New In
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
              Fresh fits on the rail
            </h2>
          </div>

          <button
            onClick={() => setActiveView('catalog')}
            className="hidden sm:inline-flex btn-glass px-5 py-2 text-xs font-bold gap-1.5 text-[#E8CB7A] border-[#D4AF37]/50"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Product Cards Grid: 2 columns on mobile, 4 columns on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {freshProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="glass-card rounded-[24px] sm:rounded-[28px] overflow-hidden border-[#D4AF37]/25 hover:border-[#D4AF37]/60 transition-all duration-300 cursor-pointer flex flex-col justify-between group p-3 sm:p-4"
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

        {/* Mobile View All CTA */}
        <div className="text-center sm:hidden pt-2">
          <button
            onClick={() => setActiveView('catalog')}
            className="btn-glass w-full py-3 text-xs font-bold gap-2 text-[#E8CB7A]"
          >
            <span>View all products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 5. WHY SHOP AT FITSZ */}
      <WhyShopSection />

      {/* 6. HOW IT WORKS */}
      <section
        id="how-it-works-section"
        className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6"
      >
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="eyebrow-label text-xs">
            Seamless & Direct
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
            How it works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Panel 1: For Shoppers */}
          <div className="glass-card p-6 sm:p-8 rounded-[32px] border-[#D4AF37]/30 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#F4EBDD]">
                For shoppers
              </h3>
              <p className="text-sm text-[#CDBBA8] leading-relaxed">
                Browse authentic drops from verified Nigerian fashion labels, choose
                your custom size & shade, and message directly to order. No complex
                cart or hidden checkout fees.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">1</span>
                  <span>Browse upcoming and established Nigerian streetwear labels.</span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">2</span>
                  <span>Select sizes, colors, and see verified transparent pricing in ₦.</span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">3</span>
                  <span>Message the brand directly to confirm dispatch and delivery.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveView('catalog')}
              className="btn-gold w-full sm:w-auto px-6 py-3 text-xs font-bold uppercase tracking-wider min-h-[44px]"
            >
              Start browsing drops
            </button>
          </div>

          {/* Panel 2: For Brands */}
          <div className="glass-card p-6 sm:p-8 rounded-[32px] border-[#D4AF37]/30 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <Store className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#F4EBDD]">
                For brands
              </h3>
              <p className="text-sm text-[#CDBBA8] leading-relaxed">
                Join as a Nigerian brand owner. Set up your bespoke brand page,
                list your streetwear pieces, and receive buyer orders directly into
                your verified brand inbox.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">1</span>
                  <span>Join as a brand owner and verify your Nigerian fashion brand.</span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">2</span>
                  <span>Set up your brand identity, logo, lookbook, and product catalog.</span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F4EBDD]">
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0">3</span>
                  <span>List new drops and manage incoming customer order requests.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (currentUser?.role === 'vendor') {
                  setActiveView('vendor_dashboard');
                } else {
                  openAuthModal('signup', 'Join FITSz as a brand owner to set up your studio.');
                }
              }}
              className="btn-glass w-full sm:w-auto px-6 py-3 text-xs font-bold uppercase tracking-wider min-h-[44px] text-[#E8CB7A] border-[#D4AF37]"
            >
              Open your studio
            </button>
          </div>
        </div>
      </section>

      {/* 6. SELL BAND BANNER */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="glass-card p-8 sm:p-12 rounded-[32px] border-[#D4AF37]/40 shadow-2xl relative overflow-hidden bg-gradient-to-r from-[#3B0A17]/80 via-[#5E1226]/40 to-[#0A0506]/90">
          <div className="max-w-2xl space-y-4">
            <div className="eyebrow-label text-xs">
              Own a Nigerian brand?
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-[#F4EBDD] leading-tight">
              Open your studio on FITS<span className="italic text-[#D4AF37] font-serif font-bold">z</span>.
            </h2>
            <p className="text-sm sm:text-base text-[#CDBBA8] leading-relaxed">
              Create your brand page, list your pieces, and get order requests
              straight to your inbox. Connect with thousands of streetwear lovers
              across Nigeria and the diaspora.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
              <button
                onClick={() => {
                  if (currentUser?.role === 'vendor') {
                    setActiveView('vendor_dashboard');
                  } else {
                    openAuthModal('signup', 'Open your brand studio on FITSz.');
                  }
                }}
                className="btn-gold px-8 py-3.5 text-sm font-bold min-h-[50px] shadow-lg shadow-[#D4AF37]/20"
              >
                Open your studio
              </button>

              <button
                onClick={scrollToHowItWorks}
                className="btn-glass px-8 py-3.5 text-sm font-semibold min-h-[50px] border-[#D4AF37]/60"
              >
                See how it works
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
