import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Store,
  Layers,
  Search,
  ExternalLink,
  Tag,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { VerifiedBadge } from './VerifiedBadge';

export const AdminDashboard: React.FC = () => {
  const {
    brands,
    products,
    toggleBrandVerified,
    toggleBrandFeatured,
    toggleBrandSuspended,
    toggleProductFeatured,
    setSelectedProduct,
    setSelectedBrand,
    setActiveView,
    isAdmin,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'vendors' | 'listings'>('vendors');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isAdmin) {
    return (
      <div className="relative z-10 py-24 px-4 sm:px-6 max-w-lg mx-auto text-center space-y-6">
        <div className="w-16 h-16 rounded-full glass-pill border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center mx-auto shadow-lg shadow-[#D4AF37]/10">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
            Admin Access Restricted
          </h1>
          <p className="text-xs text-[#CDBBA8] leading-relaxed">
            Marketplace moderation requires an authorized administrator profile (profiles.role = 'admin') in the database.
          </p>
        </div>
        <button
          onClick={() => setActiveView('home')}
          className="btn-gold px-6 py-3 text-xs font-bold uppercase tracking-wider shadow-md"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const filteredBrands = brands.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.location.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q)
    );
  });

  const filteredProducts = products.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.brandName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  return (
    <div className="relative z-10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 glass-pill px-3 py-1 border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Console</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
            Marketplace Moderation
          </h1>
          <p className="text-xs text-[#CDBBA8] mt-1">
            Manage verified partner credentials, featured curations, and marketplace listings.
          </p>
        </div>

        {/* Search */}
        <div className="flex items-center glass-pill px-4 py-2 border-[#D4AF37]/30 text-xs w-full sm:w-72">
          <Search className="w-4 h-4 text-[#D4AF37] mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search brands or pieces..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Glass Tabs: Vendors and Listings */}
      <div className="flex items-center gap-2 p-1.5 glass-card rounded-2xl border-[#D4AF37]/30 max-w-md">
        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${
            activeTab === 'vendors'
              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-md shadow-[#D4AF37]/20'
              : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
          }`}
        >
          Vendors ({brands.length})
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${
            activeTab === 'listings'
              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-md shadow-[#D4AF37]/20'
              : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
          }`}
        >
          Listings ({products.length})
        </button>
      </div>

      {/* Tab 1: Vendors Table */}
      {activeTab === 'vendors' && (
        <div className="glass-card rounded-[32px] border-[#D4AF37]/30 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-4 px-6">Brand Details</th>
                  <th className="py-4 px-6">Location</th>
                  <th className="py-4 px-6 text-center">Verified Partner</th>
                  <th className="py-4 px-6 text-center">Featured Status</th>
                  <th className="py-4 px-6 text-center">Account Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredBrands.map((brand) => (
                  <tr
                    key={brand.id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full border border-[#D4AF37]/40 overflow-hidden bg-[#1E080F] shrink-0">
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-serif font-bold text-sm text-[#F4EBDD]">
                            {brand.name}
                          </div>
                          <div className="text-[11px] text-[#CDBBA8]">
                            {brand.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-[#CDBBA8]">
                      {brand.location}, {brand.state}
                    </td>

                    {/* Gold Toggle for Verified */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleBrandVerified(brand.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer ${
                          brand.verified
                            ? 'bg-[#D4AF37] text-[#0A0506] shadow-sm shadow-[#D4AF37]/30'
                            : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            brand.verified ? 'fill-[#0A0506] text-[#D4AF37]' : ''
                          }`}
                        />
                        <span>{brand.verified ? 'Verified' : 'Unverified'}</span>
                      </button>
                    </td>

                    {/* Gold Toggle for Featured */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleBrandFeatured(brand.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer ${
                          brand.featured
                            ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm shadow-[#D4AF37]/30'
                            : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{brand.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>

                    {/* Account Status / Suspended */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleBrandSuspended(brand.id)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all ${
                          brand.suspended
                            ? 'bg-red-500/20 text-[#E7A3A3] border border-red-500/30'
                            : 'bg-emerald-500/20 text-[#7FE0A8] border border-emerald-500/30'
                        }`}
                      >
                        {brand.suspended ? 'Suspended' : 'Active'}
                      </button>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => {
                          setSelectedBrand(brand);
                          setActiveView('brands');
                        }}
                        className="text-xs text-[#D4AF37] hover:text-[#E8CB7A] font-semibold"
                      >
                        View Studio
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Listings Table */}
      {activeTab === 'listings' && (
        <div className="glass-card rounded-[32px] border-[#D4AF37]/30 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-4 px-6">Product Item</th>
                  <th className="py-4 px-6">Brand</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6 text-center">Featured Showcase</th>
                  <th className="py-4 px-6 text-center">Stock</th>
                  <th className="py-4 px-6 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                          <img
                            src={product.images[0]}
                            alt={product.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="max-w-xs">
                          <div className="font-serif font-bold text-sm text-[#F4EBDD] line-clamp-1">
                            {product.title}
                          </div>
                          <div className="text-[10px] text-[#CDBBA8] line-clamp-1">
                            {product.sizes.join(', ')} • {product.colors.length} colors
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-[#CDBBA8] font-semibold">
                      {product.brandName}
                    </td>

                    <td className="py-4 px-6">
                      <span className="glass-pill px-2.5 py-0.5 text-[10px] text-[#E8CB7A]">
                        {product.category}
                      </span>
                    </td>

                    <td className="py-4 px-6 font-serif font-bold text-sm text-[#F4EBDD]">
                      {formatPrice(product.price)}
                    </td>

                    {/* Gold Toggle for Featured Product */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleProductFeatured(product.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer ${
                          product.featured
                            ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm shadow-[#D4AF37]/30'
                            : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{product.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>

                    <td className="py-4 px-6 text-center">
                      {product.stock_status === 'sold_out' ? (
                        <span className="stock-pill-out text-[10px]">Out of stock</span>
                      ) : (
                        <span className="stock-pill-in text-[10px]">In stock</span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-xs text-[#D4AF37] hover:text-[#E8CB7A] font-semibold"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
