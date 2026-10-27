import React, { useState } from 'react';
import {
  X,
  MessageCircle,
  Send,
  User,
  CheckCircle2,
  Phone,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

interface DirectInquiryModalProps {
  product: Product;
  onClose: () => void;
}

export const DirectInquiryModal: React.FC<DirectInquiryModalProps> = ({
  product,
  onClose,
}) => {
  const {
    currentUser,
    openAuthModal,
    createOrderOrInquiry,
    setActiveOrderThread,
    setActiveView,
    currentRole,
  } = useStore();

  const [buyerName, setBuyerName] = useState(currentUser?.fullName || '');
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(currentUser?.phone || '');
  const [message, setMessage] = useState(
    `Hello ${product.brandName}! I love the ${product.title}. Could you tell me more about sizing measurements and available restock colors?`
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Standard');
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerEmail || !buyerPhone || !message.trim()) {
      alert('Please fill out all contact fields and your inquiry message.');
      return;
    }

    if (!currentUser) {
      openAuthModal('signin', 'Please sign in so the brand can reply to you.');
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const inquiry = await createOrderOrInquiry(
        {
          type: 'inquiry',
          buyerId: currentUser.id,
          buyerName,
          buyerEmail,
          buyerPhone,
          vendorId: null, // the database fills in the brand owner from the product
          brandId: product.brandId,
          brandName: product.brandName,
          productId: product.id,
          productTitle: product.title,
          productImage: product.images[0],
          productPrice: product.price,
          selectedSize,
          selectedColor,
          quantity: 1,
          totalAmount: product.price,
          deliveryState: 'Inquiry / Pre-Order',
          deliveryAddress: 'Direct Message Thread',
          paymentMethod: 'bank_transfer',
          status: 'inquiry',
          notes: message,
        },
        message
      );

      setSubmitted(inquiry);
    } catch (err: any) {
      setSubmitError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg glass-surface rounded-[32px] overflow-hidden border border-[#D4AF37]/35 shadow-2xl my-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] p-5 sm:p-6 flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-[#F4EBDD]">
                Message Brand Atelier
              </h2>
              <p className="text-xs text-[#CDBBA8]">
                Ask <strong className="text-[#D4AF37]">{product.brandName}</strong> about sizing, custom fits, or drops
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full glass-pill border-emerald-400/40 text-[#7FE0A8] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-serif font-bold text-[#F4EBDD]">
                Message Sent to {product.brandName}!
              </h3>
              <p className="text-xs text-[#CDBBA8]">
                Your message has been delivered directly into the designer&apos;s studio inbox.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setActiveOrderThread(submitted);
                  setActiveView(currentRole === 'vendor' ? 'vendor_dashboard' : 'buyer_orders');
                  onClose();
                }}
                className="btn-gold flex-1 py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                Open Chat Thread
              </button>
              <button
                onClick={onClose}
                className="btn-glass flex-1 py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                Back to Drops
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4 text-xs">
            <div className="p-3 glass-card rounded-2xl border-[#D4AF37]/25 flex items-center gap-3">
              <img
                src={product.images[0]}
                alt={product.title}
                className="w-12 h-12 rounded-xl object-cover border border-white/10"
              />
              <div className="min-w-0">
                <span className="eyebrow-label text-[10px] text-[#D4AF37] truncate block">
                  {product.brandName}
                </span>
                <h4 className="text-xs font-bold text-[#F4EBDD] truncate">{product.title}</h4>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">Your Name</label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">Phone / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#F4EBDD] block">Email Address</label>
              <input
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#F4EBDD] block">Your Question</label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full glass-card px-3 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="pt-2">
              {submitError && (
                <p className="mb-3 text-xs text-[#E7A3A3] bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2">{submitError}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full py-3 text-xs font-bold uppercase min-h-[44px] gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Sending to Brand...' : 'Send Message to Designer'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
