import React from 'react';
import {
  ArrowRight,
  Layers,
  Shirt,
  BadgeCheck,
  Ruler,
  HeartHandshake,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { VerifiedBadge } from './VerifiedBadge';

/**
 * "Why shop at FITSz" — a bento grid of the real reasons to shop here.
 * Every claim below matches something the platform actually does
 * (multi-brand bag, mannequin try-on, verified brands, sizes + colours,
 * orders sent straight to the brand with a reference code, naira pricing).
 */

const FALLBACK_CHIPS = [
  'Hoodies',
  'Joggers',
  'Caps',
  'Polo Shirts',
  'Native & Adire Fusion',
  'Footwear & Slides',
];

const cardBase =
  'glass-card relative overflow-hidden rounded-[28px] border-[#D4AF37]/30 p-6 sm:p-7 flex flex-col gap-4 group hover:border-[#D4AF37]/60 transition-all duration-300';

const GoldHairline = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
  />
);

const Numeral: React.FC<{ n: string }> = ({ n }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none select-none absolute top-3 right-5 font-serif font-bold text-6xl sm:text-7xl leading-none text-[#D4AF37]/10 group-hover:text-[#D4AF37]/20 transition-colors"
  >
    {n}
  </span>
);

const IconBubble: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
    {children}
  </div>
);

export const WhyShopSection: React.FC = () => {
  const { brands, setActiveView } = useStore();

  const liveBrands = brands.filter((b) => !b.suspended);
  const chipSource =
    liveBrands.length > 0 ? liveBrands.map((b) => b.name) : FALLBACK_CHIPS;
  const chips = chipSource.slice(0, 6);
  const extra = chipSource.length - chips.length;

  return (
    <section
      id="why-shop-section"
      className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8"
    >
      {/* Heading */}
      <div className="space-y-2 text-center sm:text-left max-w-2xl">
        <div className="eyebrow-label text-xs">Built for Nigerian streetwear</div>
        <h2 className="text-3xl sm:text-5xl font-serif font-bold text-[#F4EBDD] leading-tight">
          Why shop at FITS
          <span className="italic text-[#D4AF37] font-serif font-bold">z</span>
        </h2>
        <p className="text-sm sm:text-base text-[#CDBBA8] leading-relaxed">
          Nigerian streetwear is spread across a hundred Instagram pages. We put
          it in one place, so shopping from many brands feels like shopping from
          one.
        </p>
      </div>

      {/* Bento grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* 1. One bag, many brands (feature card) */}
        <article
          className={`${cardBase} sm:col-span-2 bg-gradient-to-br from-[#5E1226]/60 via-[#3B0A17]/50 to-[#0A0506]/80 border-[#D4AF37]/45 justify-between`}
        >
          <GoldHairline />
          <Numeral n="01" />
          <div className="space-y-4">
            <IconBubble>
              <Layers className="w-6 h-6" />
            </IconBubble>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#F4EBDD] leading-snug">
              One bag. Many brands.
            </h3>
            <p className="text-sm sm:text-base text-[#CDBBA8] leading-relaxed max-w-xl">
              Add pieces from different Nigerian labels to a single bag. Your bag
              groups everything by brand, and checkout sends each brand its own
              order, so you never juggle ten DMs to build one outfit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {chips.map((c) => (
              <span
                key={c}
                className="glass-pill px-3.5 py-1.5 text-xs font-semibold text-[#E8CB7A] border-[#D4AF37]/35"
              >
                {c}
              </span>
            ))}
            {extra > 0 && (
              <span className="px-3.5 py-1.5 text-xs font-semibold text-[#CDBBA8]">
                +{extra} more
              </span>
            )}
          </div>
        </article>

        {/* 2. Mannequin try-on */}
        <article className={cardBase}>
          <GoldHairline />
          <Numeral n="02" />
          <IconBubble>
            <Shirt className="w-6 h-6" />
          </IconBubble>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD] leading-snug">
            Try the outfit on first
          </h3>
          <p className="text-sm text-[#CDBBA8] leading-relaxed">
            Open the mannequin view in your bag and see the whole look together,
            in the colours you picked, before you place a single order.
          </p>
        </article>

        {/* 3. Verified brands */}
        <article className={cardBase}>
          <GoldHairline />
          <Numeral n="03" />
          <IconBubble>
            <BadgeCheck className="w-6 h-6" />
          </IconBubble>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD] leading-snug">
            Brands we check
          </h3>
          <p className="text-sm text-[#CDBBA8] leading-relaxed">
            Look for the verified badge. It means the FITSz team has reviewed the
            brand behind the pieces.
          </p>
          <div className="mt-auto pt-1">
            <span className="glass-pill px-3 py-1 border-[#D4AF37]/35 inline-flex items-center">
              <VerifiedBadge />
            </span>
          </div>
        </article>

        {/* 4. Size + shade */}
        <article className={cardBase}>
          <GoldHairline />
          <Numeral n="04" />
          <IconBubble>
            <Ruler className="w-6 h-6" />
          </IconBubble>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD] leading-snug">
            Your size. Your shade.
          </h3>
          <p className="text-sm text-[#CDBBA8] leading-relaxed">
            Choose the size and colour on every piece, and see the price in naira
            up front. What you pick is what the brand gets.
          </p>
          <div className="mt-auto flex items-center gap-1.5 pt-1" aria-hidden="true">
            {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
              <span
                key={s}
                className="glass-pill min-w-[34px] h-[28px] px-2 rounded-full text-[11px] font-bold text-[#F4EBDD] flex items-center justify-center"
              >
                {s}
              </span>
            ))}
          </div>
        </article>

        {/* 5. Straight from the brand */}
        <article className={`${cardBase} sm:col-span-2 lg:col-span-1`}>
          <GoldHairline />
          <Numeral n="05" />
          <IconBubble>
            <HeartHandshake className="w-6 h-6" />
          </IconBubble>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD] leading-snug">
            Straight from the brand
          </h3>
          <p className="text-sm text-[#CDBBA8] leading-relaxed">
            Every order goes to the brand itself with a reference code, so you
            buy from the people who made the piece and help Nigerian labels,
            upcoming and established, grow.
          </p>
        </article>
      </div>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
        <button
          onClick={() => {
            setActiveView('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="btn-gold px-8 py-3.5 text-sm font-bold min-h-[50px] gap-2 tracking-wide shadow-lg shadow-[#D4AF37]/20"
        >
          <span>Start shopping</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
