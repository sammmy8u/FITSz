import React, { useEffect, useMemo, useState } from 'react';
import { X, ShoppingBag, Trash2, ArrowRight, Shirt, Store, Plus, Minus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CartItem } from '../types';
import { MannequinFigure, Outfit, SLOT_LABEL, SLOT_ORDER, Slot, slotForCategory } from '../mannequin/MannequinFigure';
import { CartCheckoutModal } from './CartCheckoutModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const naira = (amount: number) => '₦' + new Intl.NumberFormat('en-NG').format(amount || 0);

/** The mannequin needs a clean #rrggbb. Vendors can type anything, so fall back to a neutral grey. */
const safeHex = (hex?: string) => {
  const h = (hex || '').trim();
  if (/^#[0-9a-f]{6}$/i.test(h)) return h;
  if (/^#[0-9a-f]{3}$/i.test(h)) return '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  return '#8A8A8A';
};

type Tab = 'bag' | 'mannequin';

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotal,
    clearCart,
    currentUser,
    openAuthModal,
    setSelectedProduct,
    setActiveView,
  } = useStore();

  const [tab, setTab] = useState<Tab>('bag');
  const [showCheckout, setShowCheckout] = useState(false);
  // which bag line is worn in each slot, when a slot has more than one piece
  const [pick, setPick] = useState<Partial<Record<Slot, string>>>({});

  // groups of bag lines per brand, in the order the brands were first added
  const groups = useMemo(() => {
    const map = new Map<string, { brandId: string; brandName: string; items: CartItem[]; subtotal: number }>();
    cart.forEach((item) => {
      const key = item.product.brandId;
      const g = map.get(key) || { brandId: key, brandName: item.product.brandName, items: [], subtotal: 0 };
      g.items.push(item);
      g.subtotal += item.product.price * item.quantity;
      map.set(key, g);
    });
    return Array.from(map.values());
  }, [cart]);

  // bag lines per body slot
  const bySlot = useMemo(() => {
    const map: Partial<Record<Slot, CartItem[]>> = {};
    cart.forEach((item) => {
      const slot = slotForCategory(item.product.category);
      (map[slot] = map[slot] || []).push(item);
    });
    return map;
  }, [cart]);

  const worn = useMemo(() => {
    const out: Partial<Record<Slot, CartItem>> = {};
    (Object.keys(bySlot) as Slot[]).forEach((slot) => {
      const list = bySlot[slot] || [];
      out[slot] = list.find((i) => i.id === pick[slot]) || list[list.length - 1];
    });
    return out;
  }, [bySlot, pick]);

  const outfit: Outfit = useMemo(() => {
    const o: Outfit = {};
    (Object.keys(worn) as Slot[]).forEach((slot) => {
      const item = worn[slot];
      if (item) {
        o[slot] = { category: item.product.category, hex: safeHex(item.selectedColor?.hex), title: item.product.title };
      }
    });
    return o;
  }, [worn]);

  // nothing to try on: go back to the bag view
  useEffect(() => {
    if (cart.length === 0 && tab !== 'bag') setTab('bag');
  }, [cart.length, tab]);

  // close the checkout form if the drawer is closed
  useEffect(() => {
    if (!isOpen) setShowCheckout(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const openCheckout = () => {
    if (cart.length === 0) return;
    if (!currentUser) {
      openAuthModal('signin', 'Please sign in or create an account to place your order.', () => setShowCheckout(true));
      return;
    }
    setShowCheckout(true);
  };

  const openProduct = (item: CartItem) => {
    setSelectedProduct(item.product);
    onClose();
  };

  const brandCount = groups.length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div className="fixed inset-0 bg-[#0A0506]/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md glass-surface h-full shadow-2xl flex flex-col border-l border-[#D4AF37]/35 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] text-[#F4EBDD] flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-[#F4EBDD]">Shopping Bag</h2>
              <span className="text-[11px] text-[#CDBBA8]">
                {cart.length} piece{cart.length !== 1 ? 's' : ''}
                {brandCount > 0 && ` from ${brandCount} brand${brandCount !== 1 ? 's' : ''}`}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        {cart.length > 0 && (
          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 glass-pill p-1 text-xs font-bold">
              {(
                [
                  { id: 'bag', label: 'My bag', icon: Store },
                  { id: 'mannequin', label: 'Try on mannequin', icon: Shirt },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-full transition ${
                    tab === id ? 'bg-[#D4AF37] text-[#0A0506]' : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-24 space-y-3">
              <div className="w-16 h-16 rounded-full glass-pill border-[#D4AF37]/30 flex items-center justify-center mx-auto text-[#D4AF37]">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif font-bold text-base text-[#F4EBDD]">Your bag is empty</h3>
              <p className="text-xs text-[#CDBBA8] max-w-xs mx-auto">
                Mix pieces from different Nigerian brands in one bag, then see how they look together.
              </p>
              <button
                className="btn-gold px-6 py-2.5 text-xs font-bold mt-2"
                onClick={() => {
                  setActiveView('catalog');
                  onClose();
                }}
              >
                Start shopping
              </button>
            </div>
          ) : tab === 'bag' ? (
            groups.map((g) => (
              <section key={g.brandId} className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="eyebrow-label text-[11px] text-[#D4AF37] font-bold uppercase tracking-wider">{g.brandName}</h3>
                  <span className="text-[11px] text-[#CDBBA8]">
                    {g.items.length} item{g.items.length !== 1 ? 's' : ''} • {naira(g.subtotal)}
                  </span>
                </div>
                {g.items.map((item) => (
                  <div key={item.id} className="p-3 glass-card rounded-2xl border-[#D4AF37]/25 flex items-center gap-3.5">
                    <button onClick={() => openProduct(item)} className="shrink-0" aria-label={`Open ${item.product.title}`}>
                      <img
                        src={item.product.images?.[0]}
                        alt={item.product.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 rounded-xl object-cover border border-white/10"
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-[#F4EBDD] truncate">{item.product.title}</h4>
                      <div className="text-[11px] text-[#CDBBA8] my-1 flex items-center gap-1.5 flex-wrap">
                        <span>
                          Size <strong className="text-[#F4EBDD]">{item.selectedSize}</strong>
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/30"
                            style={{ background: safeHex(item.selectedColor?.hex) }}
                          />
                          <strong className="text-[#F4EBDD]">{item.selectedColor?.name}</strong>
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-serif font-bold text-sm text-[#F4EBDD]">{naira(item.product.price * item.quantity)}</span>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center glass-pill px-1.5 py-0.5 border-white/10 text-xs">
                            <button
                              onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="p-1 text-[#CDBBA8] hover:text-[#F4EBDD]"
                              aria-label="Less"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-1.5 font-bold text-[#F4EBDD]">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              className="p-1 text-[#CDBBA8] hover:text-[#F4EBDD]"
                              aria-label="More"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="p-1 text-[#E7A3A3] hover:text-red-400" title="Remove">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            ))
          ) : (
            <MannequinPanel
              outfit={outfit}
              bySlot={bySlot}
              worn={worn}
              onPick={(slot, id) => setPick((p) => ({ ...p, [slot]: id }))}
              onGoToBag={() => setTab('bag')}
            />
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-white/10 glass-surface space-y-3.5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#CDBBA8]">
                <span>Total ({cart.length} piece{cart.length !== 1 ? 's' : ''})</span>
                <span className="font-serif font-bold text-base text-[#F4EBDD]">{naira(cartTotal)}</span>
              </div>
              {brandCount > 1 && (
                <p className="text-[11px] text-[#CDBBA8] leading-relaxed">
                  {brandCount} brands, {brandCount} separate orders. Each brand confirms and ships its own pieces.
                </p>
              )}
            </div>
            <button
              onClick={openCheckout}
              className="btn-gold w-full py-3.5 text-xs font-bold uppercase tracking-wider min-h-[48px] gap-2 shadow-xl shadow-[#D4AF37]/25"
            >
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={clearCart} className="w-full text-center text-[11px] text-[#CDBBA8] hover:text-[#E7A3A3] transition-colors">
              Clear shopping bag
            </button>
          </div>
        )}
      </div>

      {showCheckout && (
        <CartCheckoutModal
          onClose={() => setShowCheckout(false)}
          onDone={() => {
            setShowCheckout(false);
            // an emptied bag has nothing left to show, so close it; a bag with leftovers stays open
            if (cart.length === 0) onClose();
          }}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
interface MannequinPanelProps {
  outfit: Outfit;
  bySlot: Partial<Record<Slot, CartItem[]>>;
  worn: Partial<Record<Slot, CartItem>>;
  onPick: (slot: Slot, cartItemId: string) => void;
  onGoToBag: () => void;
}

const MannequinPanel: React.FC<MannequinPanelProps> = ({ outfit, bySlot, worn, onPick }) => {
  const filled = SLOT_ORDER.filter((s) => (bySlot[s] || []).length > 0);
  const empty = SLOT_ORDER.filter((s) => (bySlot[s] || []).length === 0);

  return (
    <div className="space-y-4">
      <div
        className="rounded-3xl border border-[#D4AF37]/25 p-2"
        style={{ background: 'radial-gradient(ellipse at 50% 30%, #5E1226 0%, #1A0A0F 72%)' }}
      >
        <MannequinFigure outfit={outfit} className="mx-auto h-[min(48vh,440px)] w-auto" />
      </div>

      <p className="text-[11px] text-[#CDBBA8] leading-relaxed px-1">
        A style preview using the colours you picked. Real fit and fabric are shown on each product's photos.
      </p>

      <div className="space-y-2.5">
        {filled.map((slot) => {
          const items = bySlot[slot] || [];
          const current = worn[slot];
          return (
            <div key={slot} className="glass-card rounded-2xl p-3 border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">{SLOT_LABEL[slot]}</span>
                {slot === 'belt' && worn.outer ? (
                  <span className="text-[10px] text-[#CDBBA8]">hidden under your top layer</span>
                ) : (
                  items.length > 1 && <span className="text-[10px] text-[#CDBBA8]">{items.length} in your bag, pick one to wear</span>
                )}
              </div>
              <div className="space-y-1.5">
                {items.map((item) => {
                  const active = current?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onPick(slot, item.id)}
                      disabled={items.length === 1}
                      className={`w-full flex items-center gap-2.5 p-1.5 rounded-xl text-left transition border ${
                        active ? 'border-[#D4AF37]/70 bg-[#D4AF37]/10' : 'border-transparent hover:bg-white/5'
                      }`}
                    >
                      <img
                        src={item.product.images?.[0]}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-9 h-11 rounded-lg object-cover border border-white/10 shrink-0"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-bold text-[#F4EBDD] truncate">{item.product.title}</span>
                        <span className="block text-[10px] text-[#CDBBA8] truncate">
                          {item.product.brandName} • {item.selectedColor?.name}
                        </span>
                      </span>
                      <span
                        className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                        style={{ background: safeHex(item.selectedColor?.hex) }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {empty.length > 0 && (
        <p className="text-[11px] text-[#CDBBA8] px-1 leading-relaxed">
          Nothing in your bag yet for: {empty.map((s) => SLOT_LABEL[s].toLowerCase()).join(', ')}.
        </p>
      )}
    </div>
  );
};
