import React, { useMemo, useState } from 'react';
import { Search, ChevronDown, Send, MapPin, Phone, Mail } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderOrInquiry, OrderStatus } from '../types';
import { Chip, EmptyState, StatusBadge, formatNaira, inputCls, selectCls, timeAgo } from './ui';

const STATUSES: OrderStatus[] = ['inquiry', 'pending', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled'];

const toneFor = (s: OrderStatus): 'good' | 'warn' | 'bad' | 'gold' | 'muted' =>
  s === 'delivered' ? 'good' : s === 'cancelled' ? 'bad' : s === 'pending' || s === 'inquiry' ? 'warn' : 'gold';

export const OrdersTab: React.FC = () => {
  const { orders, brands } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'open' | OrderStatus>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (status === 'open' && !['inquiry', 'pending', 'confirmed', 'in_production', 'shipped'].includes(o.status)) return false;
        if (status !== 'all' && status !== 'open' && o.status !== status) return false;
        if (!q) return true;
        return [o.referenceCode, o.buyerName, o.buyerEmail, o.brandName, o.productTitle].some((x) => (x || '').toLowerCase().includes(q));
      })
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }, [orders, query, status]);

  const unowned = (o: OrderOrInquiry) => !o.vendorId && brands.find((b) => b.id === o.brandId && !b.vendorId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center glass-pill px-4 py-2 border-[#D4AF37]/30 text-xs w-full lg:w-80">
          <Search className="w-4 h-4 text-[#D4AF37] mr-2 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, buyer, brand..."
            className="w-full bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'open', 'pending', 'delivered', 'cancelled'] as const).map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
              {s[0].toUpperCase() + s.slice(1)}
            </Chip>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={orders.length === 0 ? 'No orders yet' : 'No orders match'}
          text={orders.length === 0 ? 'When a shopper orders or messages a brand, it shows up here instantly.' : 'Try a different search or filter.'}
        />
      ) : (
        <div className="space-y-3">
          {rows.map((o) => (
            <OrderRow key={o.id} order={o} open={openId === o.id} onToggle={() => setOpenId(openId === o.id ? null : o.id)} unowned={!!unowned(o)} />
          ))}
        </div>
      )}
    </div>
  );
};

const OrderRow: React.FC<{ order: OrderOrInquiry; open: boolean; onToggle: () => void; unowned: boolean }> = ({
  order: o,
  open,
  onToggle,
  unowned,
}) => {
  const { updateOrderStatus, sendOrderMessage } = useStore();
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!reply.trim()) return;
    setSending(true);
    try {
      await sendOrderMessage(o.id, reply);
      setReply('');
    } catch {
      /* the store already showed the error */
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-card rounded-[22px] overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/5 transition">
        <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
          <img src={o.productImage} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif font-bold text-sm text-[#F4EBDD] truncate">{o.productTitle}</span>
            <StatusBadge tone={toneFor(o.status)}>{o.status.replace('_', ' ')}</StatusBadge>
            {o.type === 'inquiry' && <StatusBadge tone="muted">message</StatusBadge>}
            {unowned && <StatusBadge tone="warn">brand has no owner: reply as FITSz</StatusBadge>}
          </div>
          <div className="text-[11px] text-[#CDBBA8] mt-1 truncate">
            {o.referenceCode} • {o.brandName} • {o.buyerName} • {timeAgo(o.updated_at)}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-serif font-bold text-sm text-[#F4EBDD]">{formatNaira(o.totalAmount)}</div>
          <div className="text-[11px] text-[#CDBBA8]">{o.messages.length} message{o.messages.length === 1 ? '' : 's'}</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#D4AF37] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="border-t border-white/10 p-4 sm:p-5 grid lg:grid-cols-2 gap-6">
          <div className="space-y-4 text-xs text-[#CDBBA8]">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">Order</div>
              <p>
                {o.quantity} × {o.productTitle} • Size {o.selectedSize} • {o.selectedColor}
              </p>
              <p>
                {formatNaira(o.productPrice)} each, {formatNaira(o.totalAmount)} total • pays by {String(o.paymentMethod).replace('_', ' ')}
              </p>
              {o.notes && <p className="italic">"{o.notes}"</p>}
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">Buyer</div>
              <p className="text-[#F4EBDD] font-semibold">{o.buyerName}</p>
              <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {o.buyerEmail}</p>
              <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {o.buyerPhone}</p>
              <p className="flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {o.deliveryAddress}, {o.deliveryState}</p>
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">Status</div>
              <select
                className={selectCls + ' max-w-[220px]'}
                value={o.status}
                onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus).catch(() => undefined)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-[#1A0A0F]">
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] mb-2">Conversation</div>
            <div className="flex-1 max-h-72 overflow-y-auto space-y-2 pr-1">
              {o.messages.length === 0 && <p className="text-xs text-[#CDBBA8]">No messages yet.</p>}
              {o.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs max-w-[90%] ${
                    m.senderRole === 'buyer' ? 'bg-white/8 text-[#F4EBDD]' : 'bg-[#5E1226]/60 text-[#F4EBDD] ml-auto'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#E8CB7A] mb-0.5">
                    {m.senderName} • {m.senderRole}
                  </div>
                  {m.content}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <input
                className={inputCls}
                value={reply}
                placeholder="Reply as FITSz..."
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
              />
              <button onClick={send} disabled={sending || !reply.trim()} className="btn-gold w-11 h-11 !min-h-0 shrink-0 disabled:opacity-50" aria-label="Send reply">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
