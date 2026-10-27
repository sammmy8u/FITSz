import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface LegalPageProps {
  type: 'terms' | 'privacy';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const { setActiveView } = useStore();
  const isTerms = type === 'terms';
  const title = isTerms ? 'Terms of Service' : 'Privacy Policy';

  return (
    <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      <button
        onClick={() => setActiveView('home')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37] hover:text-[#E8CB7A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="glass-card p-8 sm:p-12 rounded-[32px] border-[#D4AF37]/30 space-y-6">
        <div className="space-y-2">
          <div className="eyebrow-label text-xs">Legal & Compliance</div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
            {title}
          </h1>
          <p className="text-xs text-[#CDBBA8]">
            Last updated: October 2026
          </p>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-6 text-sm text-[#CDBBA8] leading-relaxed">
          <div className="p-4 rounded-2xl bg-white/5 border border-[#D4AF37]/20 text-[#E8CB7A] font-semibold text-center">
            [LEGAL TEXT TO BE ADDED]
          </div>

          <p>
            FITSz is a dedicated multi-vendor marketplace connecting authentic Nigerian fashion
            designers with buyers worldwide. All orders and communications are facilitated directly
            with brand studios under verified Nigerian fashion standards.
          </p>

          <div className="p-6 rounded-2xl glass-pill border-[#D4AF37]/20 flex items-center gap-4">
            <Shield className="w-6 h-6 text-[#D4AF37] shrink-0" />
            <p className="text-xs text-[#F4EBDD]">
              For legal inquiries, brand verification policies, or merchant dispute resolution,
              please contact <span className="text-[#D4AF37] font-semibold">legal@fitsz.ng</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
