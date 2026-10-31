import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  User,
  ShoppingBag,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Store,
  Package,
  Layers,
  ArrowRight,
  Home,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FitszLogo } from './FitszLogo';
import { Brand } from '../types';

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

export const Navbar: React.FC = () => {
  const {
    currentUser,
    currentRole,
    switchRole,
    logout,
    openAuthModal,
    activeView,
    setActiveView,
    filters,
    setFilters,
    brands,
    setSelectedBrand,
    cart,
    isAdmin,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const cartItemCount = (cart || []).reduce(
    (total, item) => total + (item?.quantity || 1),
    0
  );

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when toggled open
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Brands whose name matches what the shopper is typing
  const typed = searchQuery.trim();
  const brandMatches: Brand[] =
    norm(typed).length >= 2
      ? (brands || [])
          .filter((b) => !b.suspended && norm(b.name).includes(norm(typed)))
          .slice(0, 4)
      : [];

  // Searching or tapping a brand opens that brand's own shop (the clothes rail)
  const openBrandShop = (brand: Brand) => {
    setFilters((prev) => ({ ...prev, search: '' }));
    setSelectedBrand(brand);
    setActiveView('brands');
    setSearchQuery('');
    setSearchOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exact = brandMatches.find((b) => norm(b.name) === norm(typed));
    const onlyOne =
      brandMatches.length === 1 && norm(typed).length >= 4 ? brandMatches[0] : undefined;
    const hit = exact || onlyOne;
    if (hit) {
      openBrandShop(hit);
      return;
    }
    setFilters((prev) => ({ ...prev, search: searchQuery }));
    if (activeView !== 'catalog' && activeView !== 'marketplace') {
      setActiveView('catalog');
    }
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-2 sm:top-4 lg:top-5 z-40 px-2 sm:px-4 lg:px-6 max-w-7xl mx-auto w-full">
      {/* Floating Glass Pill Navigation Bar */}
      <nav
        aria-label="Primary Navigation"
        className="glass-pill px-3 sm:px-5 lg:px-7 py-2 sm:py-2.5 lg:py-3 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300 min-h-[52px] sm:min-h-[58px] lg:min-h-[64px]"
      >
        {/* Top Left: Stylish General Home Button & FITSz wordmark */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveView('home');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`group relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 aspect-square transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
              activeView === 'home'
                ? 'bg-gradient-to-tr from-[#B08A25] via-[#D4AF37] to-[#EFD78A] text-[#0A0506] shadow-[0_0_16px_rgba(212,175,55,0.35)]'
                : 'glass-pill border-[#D4AF37]/35 text-[#D4AF37] hover:text-[#0A0506] hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:shadow-[0_0_18px_rgba(212,175,55,0.25)]'
            }`}
            aria-label="FITSz Home"
            title="Return to Home"
          >
            <Home className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110" />
          </button>

          <div className="h-4 sm:h-5 w-px bg-[#D4AF37]/30 shrink-0" aria-hidden="true" />

          {/* FITSz wordmark */}
          <div
            onClick={() => {
              setActiveView('home');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="cursor-pointer shrink-0 py-0.5 sm:py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            aria-label="FITSz Brand Home"
          >
            <div className="block sm:hidden">
              <FitszLogo size="sm" />
            </div>
            <div className="hidden sm:block">
              <FitszLogo size="md" />
            </div>
          </div>
        </div>

        {/* Center: Desktop Navigation Links (Shop, Brands, About) */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          <button
            onClick={() => setActiveView('catalog')}
            className={`text-sm font-semibold tracking-wide transition-colors whitespace-nowrap py-1 ${
              activeView === 'catalog' || activeView === 'marketplace'
                ? 'text-[#D4AF37] border-b border-[#D4AF37]'
                : 'text-[#F4EBDD] hover:text-[#E8CB7A]'
            }`}
          >
            Shop
          </button>
          <button
            onClick={() => setActiveView('brands')}
            className={`text-sm font-semibold tracking-wide transition-colors whitespace-nowrap py-1 ${
              activeView === 'brands'
                ? 'text-[#D4AF37] border-b border-[#D4AF37]'
                : 'text-[#F4EBDD] hover:text-[#E8CB7A]'
            }`}
          >
            Brands
          </button>
          <button
            onClick={() => setActiveView('about')}
            className={`text-sm font-semibold tracking-wide transition-colors whitespace-nowrap py-1 ${
              activeView === 'about'
                ? 'text-[#D4AF37] border-b border-[#D4AF37]'
                : 'text-[#F4EBDD] hover:text-[#E8CB7A]'
            }`}
          >
            About
          </button>
          {currentUser && (
            <button
              onClick={() => setActiveView('buyer_orders')}
              className={`text-sm font-semibold tracking-wide transition-colors whitespace-nowrap py-1 ${
                activeView === 'buyer_orders'
                  ? 'text-[#D4AF37] border-b border-[#D4AF37]'
                : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
              }`}
            >
              My Orders
            </button>
          )}
        </div>

        {/* Right: Round Search, Sign In, Gold "Sell on FITSz" Button, Admin button, Menu toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0">
          {/* Round Search Icon Button */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full glass-pill flex items-center justify-center shrink-0 aspect-square text-[#F4EBDD] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            aria-label="Toggle search catalog"
            title="Search catalog"
          >
            <Search className="w-4 h-4 shrink-0" />
          </button>

          {/* Admin Button (shown only for admin accounts on desktop) */}
          {isAdmin && (
            <button
              onClick={() => setActiveView('admin')}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all shrink-0 ${
                activeView === 'admin'
                  ? 'bg-[#D4AF37] text-[#0A0506]'
                  : 'bg-[#5E1226]/60 text-[#E8CB7A] border border-[#D4AF37]/40 hover:bg-[#7A1A33]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
          )}

          {/* Sign In / User Profile */}
          {!currentUser ? (
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                onClick={() => openAuthModal('signin')}
                className="px-3.5 py-2 text-sm font-semibold text-[#F4EBDD] hover:text-[#D4AF37] transition-colors whitespace-nowrap min-h-[44px] inline-flex items-center shrink-0"
              >
                Sign in
              </button>
            </div>
          ) : (
            <div className="relative hidden lg:block shrink-0" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="btn-glass px-3.5 py-1.5 text-xs font-semibold gap-2 border-[#D4AF37]/40 min-h-[44px]"
                aria-expanded={profileDropdownOpen}
                aria-haspopup="true"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#3B0A17] to-[#D4AF37] flex items-center justify-center text-[#0A0506] font-bold text-xs shrink-0">
                  {currentUser.fullName ? currentUser.fullName[0].toUpperCase() : 'U'}
                </div>
                <span className="max-w-[110px] truncate text-left">
                  {currentUser.fullName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 glass-surface rounded-2xl p-2 border border-[#D4AF37]/30 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-white/10">
                    <p className="text-xs font-bold text-[#F4EBDD] truncate">
                      {currentUser.fullName}
                    </p>
                    <p className="text-[11px] text-[#CDBBA8] truncate">
                      {currentUser.email}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#E8CB7A] border border-[#D4AF37]/30">
                        {currentRole === 'vendor' ? 'Brand Studio' : 'Shopper'}
                      </span>
                      {isAdmin && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#7A1A33] text-[#F4EBDD]">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="py-1 text-xs">
                    <button
                      onClick={() => {
                        setActiveView('buyer_orders');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[#F4EBDD] hover:bg-white/10 flex items-center gap-2"
                    >
                      <Package className="w-4 h-4 text-[#D4AF37]" />
                      <span>My Orders & Inquiries</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveView('vendor_dashboard');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[#F4EBDD] hover:bg-white/10 flex items-center gap-2"
                    >
                      <Store className="w-4 h-4 text-[#D4AF37]" />
                      <span>Brand Owner Studio</span>
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setActiveView('admin');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-[#F4EBDD] hover:bg-white/10 flex items-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-white/10" />

                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[#E7A3A3] hover:bg-red-500/10 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Gold "Sell on FITSz" Button */}
          <button
            onClick={() => {
              if (currentUser?.role === 'vendor') {
                setActiveView('vendor_dashboard');
              } else {
                openAuthModal('signup', 'Join FITSz as a brand owner to create your studio.');
              }
            }}
            className="btn-gold hidden lg:inline-flex px-4 xl:px-5 py-2 text-xs font-bold tracking-wide uppercase shadow-lg shadow-[#D4AF37]/20 shrink-0"
          >
            Sell on FITSz
          </button>

          {/* Mobile / Tablet Hamburger Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full glass-pill flex items-center justify-center shrink-0 aspect-square text-[#F4EBDD] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            )}
          </button>
        </div>
      </nav>

      {/* Expandable Search Input Bar */}
      {searchOpen && (
        <div className="mt-2.5 max-w-2xl mx-auto animate-in fade-in slide-in-from-top-2 duration-200">
          <form
            onSubmit={handleSearchSubmit}
            className="glass-card p-2 flex items-center gap-3 border-[#D4AF37]/40 shadow-2xl"
          >
            <Search className="w-4 h-4 text-[#D4AF37] ml-2 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search Nigerian drops, hoodies, polo shirts, henleys, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm text-[#F4EBDD] placeholder-[#CDBBA8]/70 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#CDBBA8] hover:text-[#F4EBDD] px-2 py-1"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="btn-gold px-4 py-1.5 text-xs font-bold uppercase min-h-[36px]"
            >
              Search
            </button>
          </form>

          {/* Brand shops that match what is being typed */}
          {brandMatches.length > 0 && (
            <div className="mt-2 glass-card p-2 border-[#D4AF37]/30 shadow-2xl space-y-0.5">
              <div className="eyebrow-label text-[10px] px-3 pt-1.5 pb-1">Brand shops</div>
              {brandMatches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => openBrandShop(b)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                >
                  <span className="w-8 h-8 rounded-full border border-[#D4AF37]/60 overflow-hidden bg-[#1E080F] flex items-center justify-center shrink-0">
                    {b.logoUrl ? (
                      <img
                        src={b.logoUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-serif font-bold text-[#D4AF37] text-[11px]">
                        {b.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-[#F4EBDD] truncate">
                      {b.name}
                    </span>
                    <span className="block text-[11px] text-[#CDBBA8] truncate">
                      Open their shop
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#D4AF37] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile/Tablet Glass Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2.5 glass-surface rounded-3xl p-5 border border-[#D4AF37]/30 shadow-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-2 text-sm font-semibold">
            <button
              onClick={() => {
                setActiveView('home');
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-full text-left px-4 py-3 rounded-2xl glass-pill flex items-center justify-between transition-all ${
                activeView === 'home'
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E8CB7A]'
                  : 'text-[#F4EBDD] hover:text-[#E8CB7A]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Home className="w-4 h-4 text-[#D4AF37]" />
                <span className="font-bold">Home</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>

            <button
              onClick={() => {
                setActiveView('catalog');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-2xl glass-pill text-[#F4EBDD] flex items-center justify-between"
            >
              <span>Shop Catalog</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>

            <button
              onClick={() => {
                setActiveView('brands');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-2xl glass-pill text-[#F4EBDD] flex items-center justify-between"
            >
              <span>Featured Brands</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>

            <button
              onClick={() => {
                setActiveView('about');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-2xl glass-pill text-[#F4EBDD] flex items-center justify-between"
            >
              <span>About FITSz</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>

            {currentUser && (
              <button
                onClick={() => {
                  setActiveView('buyer_orders');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-2xl glass-pill text-[#F4EBDD] flex items-center justify-between"
              >
                <span>My Orders</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => {
                  setActiveView('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-2xl glass-pill text-[#E8CB7A] border-[#D4AF37]/40 flex items-center justify-between"
              >
                <span>Admin Dashboard</span>
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <button
              onClick={() => {
                if (currentUser?.role === 'vendor') {
                  setActiveView('vendor_dashboard');
                } else {
                  openAuthModal('signup', 'Join FITSz as a brand owner to create your studio.');
                }
                setMobileMenuOpen(false);
              }}
              className="btn-gold w-full py-3 text-sm font-bold tracking-wide uppercase"
            >
              Sell on FITSz
            </button>

            {!currentUser ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    openAuthModal('signin');
                    setMobileMenuOpen(false);
                  }}
                  className="btn-glass w-full py-2.5 text-xs font-bold"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    openAuthModal('signup');
                    setMobileMenuOpen(false);
                  }}
                  className="btn-glass w-full py-2.5 text-xs font-bold border-[#D4AF37]"
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between px-2 pt-1 text-xs text-[#CDBBA8]">
                <span>Signed in as {currentUser.fullName}</span>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-[#E7A3A3] font-bold hover:underline"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
