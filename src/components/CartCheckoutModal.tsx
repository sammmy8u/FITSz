import React, { useEffect, useMemo, useState } from 'react';
import { X, CheckCircle2, AlertTriangle, Truck, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CartCheckoutResult } from '../types';
import { NIGERIAN_STATES } from '../data/initialData';
import { isSupabaseConfigured } from '../lib/supabase';

const naira = (n: number) => '₦' + new Intl.NumberFormat('en-NG').format(n || 0);

const field =
  'w-full glass-card px-3 py-2 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]';

interface Props {
  onClose: () => void;
  /** called when the shopper is finished and wants to leave the bag (after a successful checkout) */
  onDone: () => void;
}

export const CartCheckoutModal: React.FC<Props> = ({ onClose, onDone }) => {
  const { cart, cartTotal, currentUser, openAuthModal, checkoutCart, setActiveView } = useStore();

  const [buyerName, setBuyerName] = useState(currentUser?.fullName || '');
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(currentUser?.phone || '');
  const [deliveryState, setDeliveryState] = useState(NIGERIAN_STATES[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'paystack' | 'pay_on_delivery'>('bank_transfer');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CartCheckoutResult | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.fullName) setBuyerName((v) => v || currentUser.fullName);
    if (currentUser.email) setBuyerEmail((v) => v || currentUser.email);
    if (currentUser.phone) setBuyerPhone((v) => v || (currentUser.phone as string));
  }, [currentUser]);

  const groups = useMemo(() => {
    const map = new Map<string, { brandName: string; count: number; subtotal: number }>();
    cart.forEach((item) => {
      const g = map.get(item.product.brandId) || { brandName: item.product.brandName, count: 0, subtotal: 0 };
      g.count += item.quantity;
      g.subtotal += item.product.price * item.quantity;
      map.set(item.product.brandId, g);
    });
    return Array.from(map.values());
  }, [cart]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerEmail.trim() || !buyerPhone.trim() || !deliveryAddress.trim()) {
      setError('Please fill in your name, email, phone number and delivery address.');
      return;
    }
    // the live site always has a backend, so sign-in is required there; the offline demo has none
    if (isSupabaseConfigured && !currentUser) {
      openAuthModal('signin', 'Please sign in so the brands can reply to you.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await checkoutCart({
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        deliveryState,
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod,
        notes: notes.trim() || undefined,
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Nothing was sent, so you can try again.');
    } finally {
      setLoading(false);
    }
  };

  const finished = !!result;
  const allSent = finished && result!.failed.length === 0;

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto flex items-start sm:items-center justify-center p-3 sm:p-6">
      <div className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl glass-surface rounded-[28px] overflow-hidden border border-[#D4AF37]/35 shadow-2xl my-6">
        <div className="bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] p-5 flex items-center justify-between border-b border-[#D4AF37]/30">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#F4EBDD]">
              {finished ? (allSent ? 'Orders sent' : 'Some pieces need attention') : 'Checkout your bag'}
            </h2>
            <p className="text-[11px] text-[#CDBBA8]">
              {finished
                ? `${result!.created.length} sent, ${result!.failed.length} not sent`
                : `${cart.length} piece${cart.length === 1 ? '' : 's'} from ${groups.length} brand${groups.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <button
            onClick={finished ? onDone : onClose}
            className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {finished ? (
          <div className="p-5 sm:p-6 space-y-5">
            {result!.created.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#7FE0A8] text-sm font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Sent to the brands
                </div>
                {result!.created.map((o) => (
                  <div key={o.id} className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#F4EBDD] truncate">{o.productTitle}</div>
                      <div className="text-[#CDBBA8]">{o.brandName} • Size {o.selectedSize}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-[#E8CB7A]">{o.referenceCode}</div>
                      <div className="text-[#CDBBA8]">{naira(o.totalAmount)}</div>
                    </div>
                  </div>
                ))}
                <p className="text-[11px] text-[#CDBBA8] leading-relaxed">
                  Each brand confirms its own order and will message you about payment and delivery. You can follow
                  every reply under My Orders.
                </p>
              </div>
            )}

            {result!.failed.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#F0C674] text-sm font-bold">
                  <AlertTriangle className="w-4 h-4" /> Still in your bag
                </div>
                {result!.failed.map((f) => (
                  <div key={f.item.id} className="rounded-2xl p-3.5 text-xs bg-amber-500/10 border border-amber-500/25">
                    <div className="font-bold text-[#F4EBDD]">
                      {f.item.product.title} <span className="text-[#CDBBA8] font-normal">({f.item.product.brandName})</span>
                    </div>
                    <div className="text-[#F0C674] mt-0.5">{f.message}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              {result!.created.length > 0 && (
                <button
                  className="btn-gold flex-1 py-3 text-xs font-bold uppercase tracking-wider min-h-[46px]"
                  onClick={() => {
                    setActiveView('buyer_orders');
                    onDone();
                  }}
                >
                  View my orders
                </button>
              )}
              <button className="btn-glass flex-1 py-3 text-xs font-bold min-h-[46px]" onClick={onDone}>
                {result!.failed.length > 0 ? 'Back to my bag' : 'Keep shopping'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="p-5 sm:p-6 space-y-5">
            {/* what is being ordered, grouped per brand */}
            <div className="space-y-2">
              {groups.map((g) => (
                <div key={g.brandName} className="flex items-center justify-between text-xs glass-card rounded-xl px-3.5 py-2.5">
                  <span className="text-[#F4EBDD] font-semibold">
                    {g.brandName} <span className="text-[#CDBBA8] font-normal">• {g.count} piece{g.count === 1 ? '' : 's'}</span>
                  </span>
                  <span className="font-serif font-bold text-[#F4EBDD]">{naira(g.subtotal)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between text-sm px-1 pt-1">
                <span className="text-[#CDBBA8]">Total</span>
                <span className="font-serif font-bold text-lg text-[#E8CB7A]">{naira(cartTotal)}</span>
              </div>
              <p className="text-[11px] text-[#CDBBA8] flex items-start gap-1.5 leading-relaxed">
                <Truck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#D4AF37]" />
                Each brand receives its own order and ships its own pieces, so they may arrive separately.
              </p>
            </div>

            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-bold text-[#F4EBDD]">Full name</span>
                  <input className={field} value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-bold text-[#F4EBDD]">Phone number</span>
                  <input className={field} type="tel" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} required />
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-[#F4EBDD]">Email</span>
                <input className={field} type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} required />
              </label>
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="space-y-1 block sm:col-span-1">
                  <span className="text-[11px] font-bold text-[#F4EBDD]">State</span>
                  <select
                    className={field + ' bg-[#0A0506]'}
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st} className="bg-[#0A0506]">
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block sm:col-span-2">
                  <span className="text-[11px] font-bold text-[#F4EBDD]">Delivery address</span>
                  <input
                    className={field}
                    placeholder="Street, estate, landmark..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                  />
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-[#F4EBDD]">Note to the brands (optional)</span>
                <input className={field} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
            </div>

            <div className="space-y-2 pt-1 border-t border-white/10">
              <span className="text-[11px] font-bold text-[#F4EBDD] block pt-3">Preferred payment</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'bank_transfer', label: 'Bank Transfer' },
                  { id: 'paystack', label: 'Card / Paystack' },
                  { id: 'pay_on_delivery', label: 'Pay on Delivery' },
                ].map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                    className={`py-2 px-2 rounded-xl text-center font-bold text-[10px] transition-all ${
                      paymentMethod === pm.id ? 'bg-[#D4AF37] text-[#0A0506]' : 'glass-card border-white/10 text-[#CDBBA8]'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#CDBBA8] flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#7FE0A8]" />
                No payment is taken here. Each brand confirms stock and sends you payment details.
              </p>
            </div>

            {error && (
              <p className="text-xs text-[#E7A3A3] bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || cart.length === 0}
              className="btn-gold w-full py-3.5 text-xs font-bold uppercase tracking-wider min-h-[50px] shadow-xl shadow-[#D4AF37]/25 disabled:opacity-60"
            >
              {loading ? 'Sending to the brands...' : `Place order • ${naira(cartTotal)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
