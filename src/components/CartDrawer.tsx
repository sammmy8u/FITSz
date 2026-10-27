import React from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotal,
    clearCart,
    setSelectedProduct,
    setIsOrderModalOpen,
    currentUser,
    openAuthModal,
  } = useStore();

  if (!isOpen) return null;

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  const handleProceedCheckout = () => {
    if (!currentUser) {
      openAuthModal(
        'signin',
        'Please sign in or create an account to proceed with your order dispatch.',
        () => {
          if (cart.length > 0) {
            setSelectedProduct(cart[0].product);
            setIsOrderModalOpen(true);
            onClose();
          }
        }
      );
      return;
    }

    if (cart.length > 0) {
      setSelectedProduct(cart[0].product);
      setIsOrderModalOpen(true);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0A0506]/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md glass-surface h-full shadow-2xl flex flex-col justify-between border-l border-[#D4AF37]/35 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] text-[#F4EBDD] flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-[#F4EBDD]">
                Shopping Bag
              </h2>
              <span className="text-[11px] text-[#CDBBA8]">
                {cart.length} piece{cart.length !== 1 ? 's' : ''} from Nigerian brands
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="text-center py-24 space-y-3">
              <div className="w-16 h-16 rounded-full glass-pill border-[#D4AF37]/30 flex items-center justify-center mx-auto text-[#D4AF37]">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif font-bold text-base text-[#F4EBDD]">
                Your bag is empty
              </h3>
              <p className="text-xs text-[#CDBBA8] max-w-xs mx-auto">
                Discover authentic streetwear pieces from Severe Nature, WAF, Ashluxe, and more.
              </p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item?.product?.id || idx}-${item?.selectedSize}-${item?.selectedColor?.name}-${idx}`}
                className="p-3.5 glass-card rounded-2xl border-[#D4AF37]/25 flex items-center gap-3.5"
              >
                <img
                  src={item?.product?.images?.[0]}
                  alt={item?.product?.title || 'Product'}
                  referrerPolicy="no-referrer"
                  className="w-16 h-20 rounded-xl object-cover border border-white/10 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <span className="eyebrow-label text-[10px] text-[#D4AF37] block truncate">
                    {item?.product?.brandName}
                  </span>
                  <h4 className="text-xs font-bold text-[#F4EBDD] truncate">
                    {item?.product?.title}
                  </h4>
                  <div className="text-[11px] text-[#CDBBA8] my-1">
                    Size: <strong className="text-[#F4EBDD]">{item?.selectedSize}</strong> • Color:{' '}
                    <strong className="text-[#F4EBDD]">{item?.selectedColor?.name}</strong>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="font-serif font-bold text-sm text-[#F4EBDD]">
                      {formatPrice((item?.product?.price || 0) * (item?.quantity || 1))}
                    </span>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center glass-pill px-2 py-0.5 border-white/10 text-xs">
                        <button
                          onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="px-1 text-[#CDBBA8] hover:text-[#F4EBDD]"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold text-[#F4EBDD]">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="px-1 text-[#CDBBA8] hover:text-[#F4EBDD]"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-[#E7A3A3] hover:text-red-400"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-white/10 glass-surface space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#CDBBA8]">
                <span>Pieces Total ({cart.length})</span>
                <span className="font-serif font-bold text-sm text-[#F4EBDD]">
                  {formatPrice(cartTotal)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7FE0A8]">
                <span>Escrow Dispatch Protection</span>
                <span>Included</span>
              </div>
            </div>

            <button
              onClick={handleProceedCheckout}
              className="btn-gold w-full py-3.5 text-xs font-bold uppercase tracking-wider min-h-[48px] gap-2 shadow-xl shadow-[#D4AF37]/25"
            >
              <span>Proceed to Direct Dispatch</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={clearCart}
              className="w-full text-center text-[11px] text-[#CDBBA8] hover:text-[#E7A3A3] transition-colors"
            >
              Clear shopping bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
