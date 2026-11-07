import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { GlowBackground } from './components/GlowBackground';
import { HomeVideoBackground } from './components/HomeVideoBackground';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { BuyerCatalog } from './components/BuyerCatalog';
import { BrandDirectory } from './components/BrandDirectory';
import { VendorDashboard } from './components/VendorDashboard';
import { BuyerOrdersView } from './components/BuyerOrdersView';
import { AdminDashboard } from './admin/AdminDashboard';
import { AboutPage } from './components/AboutPage';
import { LegalPage } from './components/LegalPage';
import { LookbookView } from './components/LookbookView';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { DirectOrderModal } from './components/DirectOrderModal';
import { DirectInquiryModal } from './components/DirectInquiryModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { SupabaseModal } from './components/SupabaseModal';
import { ToastContainer } from './components/ToastContainer';

const MainAppContent: React.FC = () => {
  const {
    activeView,
    selectedProduct,
    setSelectedProduct,
    isOrderModalOpen,
    setIsOrderModalOpen,
    isInquiryModalOpen,
    setIsInquiryModalOpen,
    isCartOpen,
    setIsCartOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isSupabaseModalOpen,
    setIsSupabaseModalOpen,
    dataError,
  } = useStore();

  return (
    <div className="relative min-h-screen bg-[#0A0506] text-[#F4EBDD] font-sans flex flex-col selection:bg-[#D4AF37]/30 selection:text-white overflow-x-hidden">
      {/* Background: Scroll-driven video background on Home page; Blurred Burgundy & Gold Glow Orbs on all other pages */}
      {activeView === 'home' ? <HomeVideoBackground /> : <GlowBackground />}

      {/* Floating Glass Pill Navigation Bar */}
      <Navbar />

      {/* Global data-error banner */}
      {dataError && (
        <div className="relative z-20 bg-[#E7A3A3]/15 border-b border-[#E7A3A3]/30 px-4 py-2 text-center text-xs text-[#E7A3A3]">
          {dataError}
        </div>
      )}

      {/* Main Dynamic View Content */}
      <main className="relative z-10 flex-1">
        {activeView === 'home' && <HomePage />}
        {(activeView === 'catalog' || activeView === 'marketplace') && <BuyerCatalog />}
        {activeView === 'brands' && <BrandDirectory />}
        {activeView === 'vendor_dashboard' && <VendorDashboard />}
        {activeView === 'buyer_orders' && <BuyerOrdersView />}
        {activeView === 'admin' && <AdminDashboard />}
        {activeView === 'about' && <AboutPage />}
        {activeView === 'terms' && <LegalPage type="terms" />}
        {activeView === 'privacy' && <LegalPage type="privacy" />}
        {activeView === 'lookbook' && <LookbookView />}
      </main>

      {/* Global Design System Footer */}
      <Footer />

      {/* Global Modals & Drawers */}
      {/* 1. Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* 2. Direct Order Request Modal */}
      {isOrderModalOpen && selectedProduct && (
        <DirectOrderModal
          product={selectedProduct}
          onClose={() => setIsOrderModalOpen(false)}
        />
      )}

      {/* 3. Direct Message / Inquiry Modal */}
      {isInquiryModalOpen && selectedProduct && (
        <DirectInquiryModal
          product={selectedProduct}
          onClose={() => setIsInquiryModalOpen(false)}
        />
      )}

      {/* 4. Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* 5. Role-Based Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* 6. Architecture Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      {/* 7. Real-Time Toast Alerts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainAppContent />
    </StoreProvider>
  );
}
