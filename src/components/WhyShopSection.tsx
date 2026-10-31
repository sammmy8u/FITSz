import React from 'react';
import {
  Layers,
  Shirt,
  BadgeCheck,
  Ruler,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { VerifiedBadge } from './VerifiedBadge';

const FALLBACK_CATEGORIES = [
  'Hoodies',
  'Joggers',
  'Caps',
  'Polo Shirts',
  'Native & Adire Fusion',
  'Footwear & Slides',
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const WhyShopSection: React.FC = () => {
  const { brands, setActiveView } = useStore();

  // Filter out suspended brands
  const activeBrands = brands.filter((b) => !b.suspended);
  const displayedBrands = activeBrands.slice(0, 6);
  const extraCount = activeBrands.length - displayedBrands.length;

  const handleStartShopping = () => {
    setActiveView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="why-shop-section"
      className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 sm:space-y-10"
    >
      {/* Heading */}
      <div className="space-y-2 text-center sm:text-left max-w-3xl">
        <div className="eyebrow-label text-xs">
          Built for Nigerian streetwear
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F4EBDD] leading-tight">
          Why shop at FITS<span className="italic text-[#D4AF37]">z</span>
        </h2>
        <p className="text-sm sm:text-base text-[#CDBBA8] leading-relaxed">
          Nigerian streetwear is spread across a hundred Instagram pages. We put it in
          one place, so shopping from many brands feels like shopping from one.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* CARD 1: One bag. Many brands. (Spans 2 columns) */}
        <div className="sm:col-span-2 lg:col-span-2 relative glass-card p-6 sm:p-7 rounded-[28px] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group bg-gradient-to-br from-[#5E1226]/60 via-[#3B0A17]/50 to-[#0A0506]/80">
          {/* Hairline */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
          {/* Number watermark */}
          <span className="absolute top-4 right-6 font-serif text-4xl sm:text-5xl font-bold text-[#D4AF37]/10 select-none pointer-events-none group-hover:text-[#D4AF37]/20 transition-colors">
            01
          </span>

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-md shadow-[#D4AF37]/10">
              <Layers className="w-6 h-6" />
            </div>
            <div className="space-y-2 max-w-2xl">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
                One bag. Many brands.
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
                Add pieces from different Nigerian labels to a single bag. Your bag
                groups everything by brand, and checkout sends each brand its own order,
                so you never juggle ten DMs to build one outfit.
              </p>
            </div>
          </div>

          {/* Chips row */}
          <div className="pt-6 flex flex-wrap items-center gap-2">
            {displayedBrands.length > 0 ? (
              <>
                {displayedBrands.map((brand) => (
                  <span
                    key={brand.id}
                    className="glass-pill px-3 py-1 text-xs font-semibold text-[#E8CB7A] border-[#D4AF37]/30 bg-black/20"
                  >
                    {brand.name}
                  </span>
                ))}
                {extraCount > 0 && (
                  <span className="glass-pill px-3 py-1 text-xs font-semibold text-[#CDBBA8] border-white/10 bg-white/5">
                    +{extraCount} more
                  </span>
                )}
              </>
            ) : (
              FALLBACK_CATEGORIES.map((cat) => (
                <span
                  key={cat}
                  className="glass-pill px-3 py-1 text-xs font-semibold text-[#E8CB7A] border-[#D4AF37]/30 bg-black/20"
                >
                  {cat}
                </span>
              ))
            )}
          </div>
        </div>

        {/* CARD 2: Try the outfit on first */}
        <div className="relative glass-card p-6 sm:p-7 rounded-[28px] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
          <span className="absolute top-4 right-6 font-serif text-4xl sm:text-5xl font-bold text-[#D4AF37]/10 select-none pointer-events-none group-hover:text-[#D4AF37]/20 transition-colors">
            02
          </span>

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-md shadow-[#D4AF37]/10">
              <Shirt className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
                Try the outfit on first
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
                Open the mannequin view in your bag and see the whole look together,
                in the colours you picked, before you place a single order.
              </p>
            </div>
          </div>
        </div>

        {/* CARD 3: Brands we check */}
        <div className="relative glass-card p-6 sm:p-7 rounded-[28px] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
          <span className="absolute top-4 right-6 font-serif text-4xl sm:text-5xl font-bold text-[#D4AF37]/10 select-none pointer-events-none group-hover:text-[#D4AF37]/20 transition-colors">
            03
          </span>

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-md shadow-[#D4AF37]/10">
              <BadgeCheck className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
                Brands we check
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
                Look for the verified badge. It means the FITSz team has reviewed the
                brand behind the pieces.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <div className="inline-flex items-center glass-pill px-3 py-1.5 border-[#D4AF37]/35 bg-black/20">
              <VerifiedBadge size="sm" />
            </div>
          </div>
        </div>

        {/* CARD 4: Your size. Your shade. */}
        <div className="relative glass-card p-6 sm:p-7 rounded-[28px] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
          <span className="absolute top-4 right-6 font-serif text-4xl sm:text-5xl font-bold text-[#D4AF37]/10 select-none pointer-events-none group-hover:text-[#D4AF37]/20 transition-colors">
            04
          </span>

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-md shadow-[#D4AF37]/10">
              <Ruler className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
                Your size. Your shade.
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
                Choose the size and colour on every piece, and see the price in naira
                up front. What you pick is what the brand gets.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap gap-1.5">
            {SIZES.map((sz) => (
              <span
                key={sz}
                className="glass-pill px-3 py-1 text-[11px] font-bold text-[#F4EBDD] border-white/15 bg-white/5"
              >
                {sz}
              </span>
            ))}
          </div>
        </div>

        {/* CARD 5: Straight from the brand (spans 2 on sm, 1 on lg) */}
        <div className="sm:col-span-2 lg:col-span-1 relative glass-card p-6 sm:p-7 rounded-[28px] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
          <span className="absolute top-4 right-6 font-serif text-4xl sm:text-5xl font-bold text-[#D4AF37]/10 select-none pointer-events-none group-hover:text-[#D4AF37]/20 transition-colors">
            05
          </span>

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-md shadow-[#D4AF37]/10">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
                Straight from the brand
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
                Every order goes to the brand itself with a reference code, so you
                buy from the people who made the piece and help Nigerian labels,
                upcoming and established, grow.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Centered CTA */}
      <div className="pt-2 sm:pt-4 text-center">
        <button
          onClick={handleStartShopping}
          className="btn-gold px-8 py-3.5 text-sm sm:text-base font-bold min-h-[50px] inline-flex items-center gap-2 shadow-xl shadow-[#D4AF37]/25"
        >
          <span>Start shopping</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
