import React from 'react';
import { FitszLogo } from './FitszLogo';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setActiveView, openAuthModal, currentUser } = useStore();

  return (
    <footer className="relative z-10 border-t border-[#D4AF37]/20 bg-[#0A0506]/90 backdrop-blur-md pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div
              onClick={() => setActiveView('home')}
              className="cursor-pointer inline-block"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setActiveView('home');
              }}
            >
              <FitszLogo size="lg" />
            </div>
            <p className="text-xs sm:text-sm text-[#CDBBA8] max-w-sm leading-relaxed">
              Nigeria's fashion marketplace. Every Nigerian brand, one wardrobe.
            </p>
          </div>

          {/* SHOP Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Shop
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-[#CDBBA8]">
              <li>
                <button
                  onClick={() => setActiveView('catalog')}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveView('brands')}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Brands
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    if (currentUser) {
                      setActiveView('buyer_orders');
                    } else {
                      openAuthModal('signin', 'Sign in to view your dispatch status and order history.');
                    }
                  }}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  My orders
                </button>
              </li>
            </ul>
          </div>

          {/* SELL Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Sell
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-[#CDBBA8]">
              <li>
                <button
                  onClick={() => {
                    if (currentUser?.role === 'vendor') {
                      setActiveView('vendor_dashboard');
                    } else {
                      openAuthModal('signup', 'Open your studio on FITSz to list pieces and sell.');
                    }
                  }}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Open your studio
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    if (currentUser?.role === 'vendor') {
                      setActiveView('vendor_dashboard');
                    } else {
                      openAuthModal('signin', 'Sign in as a brand owner to access your studio dashboard.');
                    }
                  }}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Brand dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* COMPANY Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-[#CDBBA8]">
              <li>
                <button
                  onClick={() => setActiveView('about')}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveView('terms')}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveView('privacy')}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  Privacy
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#B9A794] gap-4">
          <p>© {new Date().getFullYear()} FITSz. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Lagos • Abuja • Port Harcourt • London • Atlanta
          </p>
        </div>
      </div>
    </footer>
  );
};
