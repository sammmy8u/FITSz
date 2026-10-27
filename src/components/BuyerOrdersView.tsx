import React, { useState } from 'react';
import {
  ShoppingBag,
  MessageCircle,
  Truck,
  CheckCircle2,
  Clock,
  Send,
  ExternalLink,
  MapPin,
  Building2,
  Search,
  Package,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderOrInquiry, OrderStatus } from '../types';

export const BuyerOrdersView: React.FC = () => {
  const {
    orders,
    currentUser,
    activeOrderThread,
    setActiveOrderThread,
    sendOrderMessage,
    setActiveView,
  } = useStore();

  const [chatText, setChatText] = useState('');
  const [filter, setFilter] = useState<'all' | 'orders' | 'inquiries'>('all');

  const buyerOrders = orders.filter((ord) => {
    if (filter === 'orders' && ord.type !== 'order') return false;
    if (filter === 'inquiries' && ord.type !== 'inquiry') return false;
    return true;
  });

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  return (
    <div className="relative z-10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="glass-card p-6 sm:p-8 rounded-[32px] border-[#D4AF37]/35 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 glass-pill px-3 py-1 border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-2">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Shopper Portal</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#F4EBDD]">
            My Orders & Direct Inquiries
          </h1>
          <p className="text-xs text-[#CDBBA8] mt-1">
            Track Nigerian apparel dispatches and chat directly with brand designers.
          </p>
        </div>

        <button
          onClick={() => setActiveView('catalog')}
          className="btn-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider min-h-[44px] gap-2 self-start sm:self-auto"
        >
          <Package className="w-4 h-4" />
          <span>Browse Catalog</span>
        </button>
      </div>

      {/* Two-Column Orders and Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[620px]">
        {/* Left Column: Orders List */}
        <div className="lg:col-span-5 glass-card rounded-[32px] border-[#D4AF37]/30 p-4 sm:p-6 flex flex-col justify-between shadow-xl space-y-4">
          <div className="space-y-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setFilter('all')}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all ${
                  filter === 'all'
                    ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                    : 'glass-pill text-[#CDBBA8]'
                }`}
              >
                All ({orders.length})
              </button>
              <button
                onClick={() => setFilter('orders')}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all ${
                  filter === 'orders'
                    ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                    : 'glass-pill text-[#CDBBA8]'
                }`}
              >
                Orders
              </button>
              <button
                onClick={() => setFilter('inquiries')}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all ${
                  filter === 'inquiries'
                    ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                    : 'glass-pill text-[#CDBBA8]'
                }`}
              >
                Inquiries
              </button>
            </div>
          </div>

          {/* Orders Scroll List */}
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {buyerOrders.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#CDBBA8] space-y-2">
                <ShoppingBag className="w-8 h-8 text-[#D4AF37] mx-auto opacity-70" />
                <p>No orders found. Explore the catalog to start ordering directly!</p>
              </div>
            ) : (
              buyerOrders.map((ord) => {
                const isSelected = activeOrderThread?.id === ord.id;
                return (
                  <div
                    key={ord.id}
                    onClick={() => setActiveOrderThread(ord)}
                    className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-[#3B0A17]/70 border-[#D4AF37] shadow-lg'
                        : 'glass-card border-white/10 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="font-bold text-[#E8CB7A]">{ord.referenceCode}</span>
                      <span className="text-[10px] text-[#CDBBA8] uppercase">
                        {ord.type === 'order' ? 'Direct Order' : 'Inquiry'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                        <img
                          src={ord.productImage}
                          alt={ord.productTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#F4EBDD] truncate">
                          {ord.productTitle}
                        </div>
                        <div className="text-[11px] text-[#D4AF37] font-semibold">
                          {ord.brandName}
                        </div>
                        <div className="text-[10px] text-[#CDBBA8]">
                          Size: {ord.selectedSize} • Qty: {ord.quantity}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-white/10 text-xs">
                      <span className="font-serif font-bold text-[#F4EBDD]">
                        {formatPrice(ord.totalAmount)}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          ord.status === 'confirmed' || ord.status === 'delivered'
                            ? 'bg-emerald-500/20 text-[#7FE0A8]'
                            : ord.status === 'shipped'
                            ? 'bg-blue-500/20 text-[#38BDF8]'
                            : 'bg-amber-500/20 text-[#E8CB7A]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Live Chat & Tracking */}
        <div className="lg:col-span-7 glass-card rounded-[32px] border-[#D4AF37]/30 p-6 flex flex-col justify-between shadow-xl space-y-4">
          {activeOrderThread ? (
            <div className="space-y-4 flex flex-col justify-between h-full">
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-white/10">
                <div>
                  <div className="eyebrow-label text-[10px] text-[#D4AF37]">
                    {activeOrderThread.brandName} Atelier
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#F4EBDD]">
                    {activeOrderThread.productTitle}
                  </h3>
                  <p className="text-xs text-[#CDBBA8]">
                    Ref: {activeOrderThread.referenceCode} • Delivery to {activeOrderThread.deliveryState}
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-serif font-bold text-base text-[#F4EBDD] block">
                    {formatPrice(activeOrderThread.totalAmount)}
                  </span>
                  <span className="stock-pill-in text-[10px]">
                    Status: {activeOrderThread.status}
                  </span>
                </div>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 space-y-3 p-4 rounded-2xl bg-[#0A0506]/50 border border-white/5 overflow-y-auto max-h-[360px]">
                {(!activeOrderThread.messages || activeOrderThread.messages.length === 0) ? (
                  <div className="text-center text-xs text-[#CDBBA8] py-8">
                    Start a direct conversation with {activeOrderThread.brandName} below.
                  </div>
                ) : (
                  activeOrderThread.messages.map((m) => {
                    const isMe = m.senderRole === 'buyer';
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-md p-3.5 rounded-2xl text-xs space-y-1 ${
                            isMe
                              ? 'bg-gradient-to-r from-[#5E1226] to-[#3B0A17] text-[#F4EBDD] border border-[#D4AF37]/30'
                              : 'glass-card border-white/10 text-[#F4EBDD]'
                          }`}
                        >
                          <div className="text-[10px] text-[#D4AF37] font-semibold">
                            {m.senderName} ({m.senderRole === 'vendor' ? 'Brand Atelier' : 'You'})
                          </div>
                          <p className="leading-relaxed">{m.content}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!chatText.trim()) return;
                  sendOrderMessage(activeOrderThread.id, chatText.trim());
                  setChatText('');
                }}
                className="flex items-center gap-2 pt-2"
              >
                <input
                  type="text"
                  placeholder="Ask about sizing, fabric cut, or delivery status..."
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  className="flex-1 glass-card px-4 py-3 rounded-2xl border-[#D4AF37]/30 text-xs text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  className="btn-gold px-5 py-3 text-xs font-bold uppercase min-h-[44px] gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-20 text-xs text-[#CDBBA8] space-y-2 my-auto">
              <MessageCircle className="w-10 h-10 text-[#D4AF37] mx-auto opacity-70" />
              <p>Select an order or inquiry on the left to view messages and tracking.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
