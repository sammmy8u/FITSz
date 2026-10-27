import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingBag,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  User,
  ShieldCheck,
  CreditCard,
  Building2,
  Truck,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { NIGERIAN_STATES } from '../data/initialData';

interface DirectOrderModalProps {
  product: Product;
  onClose: () => void;
}

export const DirectOrderModal: React.FC<DirectOrderModalProps> = ({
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
    brands,
  } = useStore();

  const brand = brands.find((b) => b.id === product.brandId);

  // Form State
  const [buyerName, setBuyerName] = useState(currentUser?.fullName || '');
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(currentUser?.phone || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [deliveryState, setDeliveryState] = useState(NIGERIAN_STATES[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'paystack' | 'pay_on_delivery'>('bank_transfer');
  const [notes, setNotes] = useState('');

  const [submittedOrder, setSubmittedOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.fullName) setBuyerName(currentUser.fullName);
      if (currentUser.email) setBuyerEmail(currentUser.email);
      if (currentUser.phone) setBuyerPhone(currentUser.phone);
    }
  }, [currentUser]);

  const totalAmount = product.price * quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerEmail || !buyerPhone || !deliveryAddress) {
      alert('Please fill in your name, email, phone number, and delivery address.');
      return;
    }

    if (!currentUser) {
      openAuthModal('signin', 'Please sign in so the brand can reply to you.');
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const order = await createOrderOrInquiry(
        {
          type: 'order',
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
          quantity,
          totalAmount,
          deliveryState,
          deliveryAddress,
          paymentMethod,
          status: 'pending',
          notes: notes || undefined,
        },
        `Hello ${product.brandName}! I have submitted an order request for ${quantity}x ${product.title} in Size ${selectedSize} (${selectedColor}). Delivery to ${deliveryState}. Looking forward to dispatch confirmation!`
      );

      setSubmittedOrder(order);
    } catch (err: any) {
      setSubmitError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl glass-surface rounded-[32px] overflow-hidden border border-[#D4AF37]/35 shadow-2xl my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] p-5 sm:p-6 flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#F4EBDD]">
                Direct Order Request
              </h2>
              <p className="text-xs text-[#CDBBA8]">
                Dispatches straight to <strong className="text-[#D4AF37]">{product.brandName}</strong>&apos;s studio inbox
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

        {/* If Order Submitted Successfully */}
        {submittedOrder ? (
          <div className="p-6 sm:p-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full glass-pill border-emerald-400/40 text-[#7FE0A8] flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="eyebrow-label text-xs">Direct Notification Sent</span>
              <h3 className="text-2xl font-serif font-bold text-[#F4EBDD]">
                Order Dispatched to {product.brandName}!
              </h3>
              <p className="text-xs sm:text-sm text-[#CDBBA8] max-w-md mx-auto">
                Your order reference code is{' '}
                <strong className="text-[#D4AF37] font-mono font-bold px-2 py-0.5 rounded glass-pill">
                  {submittedOrder.referenceCode}
                </strong>
                . A real-time message has been sent to the brand atelier.
              </p>
            </div>

            {/* Order Summary Card */}
            <div className="p-4 glass-card rounded-2xl border-[#D4AF37]/25 text-left text-xs space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="font-bold text-[#CDBBA8]">Item Summary</span>
                <span className="font-serif font-bold text-sm text-[#F4EBDD]">
                  {formatPrice(totalAmount)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-12 h-12 rounded-lg object-cover border border-white/10"
                />
                <div>
                  <div className="font-bold text-[#F4EBDD]">{product.title}</div>
                  <div className="text-[#CDBBA8]">
                    Size: {selectedSize} • Color: {selectedColor} • Qty: {quantity}
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10 text-[#CDBBA8] space-y-1">
                <div><strong>Recipient:</strong> {buyerName} ({buyerPhone})</div>
                <div><strong>Delivery To:</strong> {deliveryAddress}, {deliveryState}</div>
                <div><strong>Payment:</strong> {paymentMethod.replace('_', ' ').toUpperCase()}</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => {
                  setActiveOrderThread(submittedOrder);
                  setActiveView(currentRole === 'vendor' ? 'vendor_dashboard' : 'buyer_orders');
                  onClose();
                }}
                className="btn-gold flex-1 py-3 text-xs font-bold uppercase min-h-[44px] gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open Direct Vendor Chat</span>
              </button>

              <button
                onClick={onClose}
                className="btn-glass flex-1 py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          /* Order Form */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
            {/* Product Summary Row */}
            <div className="p-3.5 glass-card rounded-2xl border-[#D4AF37]/25 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-14 h-14 rounded-xl object-cover border border-white/10"
                />
                <div>
                  <span className="eyebrow-label text-[10px] text-[#D4AF37]">
                    {product.brandName}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-[#F4EBDD]">{product.title}</h4>
                  <div className="font-serif font-bold text-sm text-[#F4EBDD] mt-0.5">
                    {formatPrice(product.price)} each
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-[#CDBBA8] block">Total Amount</span>
                <span className="font-serif font-bold text-lg text-[#D4AF37]">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            {/* Customization Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">Size</label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 bg-[#0A0506] text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                >
                  {product.sizes.map((s) => (
                    <option key={s} value={s} className="bg-[#0A0506]">{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">Color</label>
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 bg-[#0A0506] text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                >
                  {product.colors.map((c) => (
                    <option key={c.name} value={c.name} className="bg-[#0A0506]">{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">Quantity</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {/* Buyer Details */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <span className="eyebrow-label text-xs">Delivery Details</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">Phone (WhatsApp)</label>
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1 sm:col-span-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">State</label>
                  <select
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                    className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 bg-[#0A0506] text-[#F4EBDD] focus:outline-none"
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st} className="bg-[#0A0506]">{st}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">Delivery Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Street, Estate, Landmark..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-[11px] font-bold text-[#F4EBDD] block">Payment Channel</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'bank_transfer', label: 'Bank Transfer' },
                  { id: 'paystack', label: 'Paystack / Card' },
                  { id: 'pay_on_delivery', label: 'Pay on Delivery' },
                ].map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`py-2 px-2 rounded-xl text-center font-bold text-[10px] transition-all ${
                      paymentMethod === pm.id
                        ? 'bg-[#D4AF37] text-[#0A0506]'
                        : 'glass-card border-white/10 text-[#CDBBA8]'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              {submitError && (
                <p className="mb-3 text-xs text-[#E7A3A3] bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2">{submitError}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full py-3.5 text-xs font-bold uppercase min-h-[50px] shadow-xl shadow-[#D4AF37]/25"
              >
                {loading ? 'Dispatched to Atelier...' : `Submit Order Request (${formatPrice(totalAmount)})`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
