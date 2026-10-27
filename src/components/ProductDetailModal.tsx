import React, { useState } from 'react';
import {
  X,
  Heart,
  MessageCircle,
  Truck,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
}) => {
  const {
    brands,
    setSelectedBrand,
    wishlist,
    toggleWishlist,
    addToCart,
    setIsOrderModalOpen,
    setIsInquiryModalOpen,
    currentUser,
    openAuthModal,
    setActiveView,
  } = useStore();

  const brand = brands.find((b) => b.id === product.brandId);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0] || { name: 'Standard', hex: '#0A0506' }
  );

  const isWishlisted = wishlist.includes(product.id);

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  const handleOpenDirectOrder = () => {
    if (!currentUser) {
      openAuthModal(
        'signin',
        'Please sign in or create an account to proceed with direct order checkout.',
        () => {
          setIsOrderModalOpen(true);
        }
      );
      return;
    }
    setIsOrderModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Two-Column Glass Modal Card */}
      <div className="relative z-10 w-full max-w-4xl glass-surface rounded-[32px] border border-[#D4AF37]/35 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Branded Header Strip */}
        <div className="px-6 py-3.5 bg-gradient-to-r from-[#3B0A17]/80 via-[#5E1226]/50 to-[#0A0506]/90 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="eyebrow-label text-xs">Atelier Drop</span>
            <span className="text-white/30">•</span>
            <button
              onClick={() => {
                if (brand) {
                  setSelectedBrand(brand);
                  setActiveView('brands');
                  onClose();
                }
              }}
              className="text-xs font-bold text-[#D4AF37] hover:text-[#E8CB7A] underline truncate max-w-[200px]"
            >
              {product.brandName}
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Column Layout (Image Left, Details Right; Stacks on mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-6 sm:p-8">
          {/* Column 1: Image Gallery (Left) */}
          <div className="md:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#1E080F]/50 border border-white/10 group">
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506]/70 via-transparent to-transparent pointer-events-none" />

              {/* Wishlist toggle */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-3 right-3 w-10 h-10 rounded-full glass-pill flex items-center justify-center transition-all ${
                  isWishlisted ? 'text-[#E7A3A3] border-red-400' : 'text-[#F4EBDD]'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E7A3A3]' : ''}`} />
              </button>

              <div className="absolute bottom-3 left-3 glass-pill px-3 py-1 text-[10px] uppercase font-bold text-[#E8CB7A]">
                {product.category}
              </div>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImage === idx
                        ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/30 scale-105'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Details & Purchase Module (Right) */}
          <div className="md:col-span-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Verified Badge */}
              <div className="flex items-center justify-between">
                {brand?.verified ? (
                  <div className="glass-pill px-3 py-1 border-[#D4AF37]/35 inline-flex items-center">
                    <VerifiedBadge />
                  </div>
                ) : (
                  <span className="text-xs text-[#CDBBA8]">Independent Nigerian Label</span>
                )}
              </div>

              {/* Title & Attribute Line */}
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
                  {product.title}
                </h2>
                {/* Attribute Line */}
                <p className="text-xs text-[#CDBBA8]">
                  {product.material || 'Premium Combed Nigerian Cotton'}{' '}
                  {product.weightGsm && `• ${product.weightGsm}`}
                </p>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed line-clamp-3">
                {product.description}
              </p>

              {/* Colour Swatches (44px tap target, 28px circle, gold ring on selected) */}
              <div className="space-y-2">
                <span className="text-xs text-[#CDBBA8] font-medium block">
                  Color: <strong className="text-[#F4EBDD]">{selectedColor.name}</strong>
                </span>
                <div className="flex items-center gap-1">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c)}
                      className="swatch-target"
                      aria-label={`Select color ${c.name}`}
                      aria-pressed={selectedColor.name === c.name}
                    >
                      <span
                        className={`swatch-circle ${
                          selectedColor.name === c.name ? 'active' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Pills (glass pill, gold fill when selected, aria-pressed) */}
              <div className="space-y-2">
                <span className="text-xs text-[#CDBBA8] font-medium block">
                  Size: <strong className="text-[#F4EBDD]">{selectedSize}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        aria-pressed={isSelected}
                        className={`min-w-[44px] h-[36px] px-3.5 rounded-full text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-md shadow-[#D4AF37]/30'
                            : 'glass-pill text-[#F4EBDD] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price & Stock Pill */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EBDD]">
                  {formatPrice(product.price)}
                </div>
                <div>
                  {product.stock_status === 'sold_out' ? (
                    <span className="stock-pill-out">Out of stock</span>
                  ) : (
                    <span className="stock-pill-in">In stock</span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions: Full-Width Gold "Message Brand to Order" Button */}
            <div className="space-y-2.5 pt-4">
              <button
                onClick={handleOpenDirectOrder}
                className="btn-gold w-full py-3.5 text-sm font-bold min-h-[50px] gap-2 tracking-wide uppercase shadow-xl shadow-[#D4AF37]/25"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message Brand to Order</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsInquiryModalOpen(true)}
                  className="btn-glass w-full py-2.5 text-xs font-bold border-[#D4AF37]/40"
                >
                  Ask a Question
                </button>
                <button
                  onClick={() => {
                    addToCart(product, selectedSize, selectedColor);
                  }}
                  className="btn-glass w-full py-2.5 text-xs font-bold text-[#E8CB7A] border-[#D4AF37]/60"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
