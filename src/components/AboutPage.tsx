import React from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles, Store, Compass } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FitszLogo } from './FitszLogo';

export const AboutPage: React.FC = () => {
  const { setActiveView, openAuthModal, currentUser } = useStore();

  return (
    <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
      <button
        onClick={() => setActiveView('home')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37] hover:text-[#E8CB7A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* Main Glass Showcase Card */}
      <div className="glass-card p-8 sm:p-12 rounded-[32px] border-[#D4AF37]/30 space-y-8">
        <div className="space-y-4 max-w-3xl">
          <div className="eyebrow-label text-xs">The Vision</div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#F4EBDD] leading-tight">
            Every Nigerian brand.{' '}
            <span className="italic text-[#D4AF37] font-serif block">
              One wardrobe.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#CDBBA8] leading-relaxed">
            FITSz was founded with a singular conviction: Nigeria creates the world's most vibrant,
            original, and expressive streetwear and contemporary silhouettes. Yet fashion lovers across
            Lagos, Abuja, and the global diaspora were forced to navigate fragmented social media pages,
            uncertain pricing, and lack of verified designer channels.
          </p>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/10">
          <div className="glass-card p-6 rounded-2xl border-[#D4AF37]/20 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-lg text-[#F4EBDD]">
              Verified Nigerian Brands
            </h3>
            <p className="text-xs text-[#CDBBA8] leading-relaxed">
              Every designer on FITSz is vetted for craft authenticity, Nigerian heritage, and quality fabrics.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border-[#D4AF37]/20 space-y-3">
            <Compass className="w-6 h-6 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-lg text-[#F4EBDD]">
              Direct to Atelier
            </h3>
            <p className="text-xs text-[#CDBBA8] leading-relaxed">
              Transparent naira pricing, direct communication with the designers, and custom sizing options.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border-[#D4AF37]/20 space-y-3">
            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-lg text-[#F4EBDD]">
              Cultural Vanguard
            </h3>
            <p className="text-xs text-[#CDBBA8] leading-relaxed">
              From Surulere skate collectives to Lekki luxury houses and Yoruba indigo resist masters.
            </p>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-serif font-bold text-xl text-[#F4EBDD]">
              Ready to explore authentic Nigerian drops?
            </h4>
            <p className="text-xs text-[#CDBBA8]">
              Browse the catalog or set up your own fashion studio.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('catalog')}
              className="btn-gold px-6 py-3 text-xs font-bold uppercase min-h-[44px]"
            >
              Shop Catalog
            </button>
            <button
              onClick={() => {
                if (currentUser?.role === 'vendor') {
                  setActiveView('vendor_dashboard');
                } else {
                  openAuthModal('signup', 'Open your brand studio on FITSz.');
                }
              }}
              className="btn-glass px-6 py-3 text-xs font-bold uppercase min-h-[44px] text-[#E8CB7A]"
            >
              Open Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
