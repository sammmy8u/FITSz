import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Phone, Search, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAsync } from '../../shared/hooks';
import { useSession } from '../../shared/session';
import {
  Badge, Button, Card, EmptyState, ErrorBanner, Input, PageHeader, Select, Sheet, Spinner, Textarea, cx, useToast,
} from '../../shared/ui';
import { ORDER_STATUSES, OrderRow, OrderStatus, friendlyError, naira, shortDate, timeAgo } from '../../shared/db';
import { listMessages, listOrders, postMessage, setOrderStatus } from '../data';

const statusTone = (s: OrderStatus) =>
  s === 'delivered' ? 'green' : s === 'cancelled' ? 'red' : s === 'pending' || s === 'inquiry' ? 'gold' : 'burgundy';

const waLink = (phone: string) => {
  let n = (phone || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '234' + n.slice(1);
  return n ? `https://wa.me/${n}` : '';
};

/* ---------- One order: details + conversation ---------- */
const OrderSheet: React.FC<{
  order: OrderRow | null; onClose: () => void; onStatus: (o: OrderRow, s: OrderStatus) => void;
}> = ({ order, onClose, onStatus }) => {
  const toast = useToast();
  const { profile } = useSession();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const { data: messages, loading, reload } = useAsync(
    async () => (order ? listMessages(order.id) : []),
    [order?.id],
  );

  // keep the thread fresh while it is open
  useEffect(() => {
    if (!order) return;
    const t = setInterval(() => reload(true), 15000);
    return () => clearInterval(t);
  }, [order?.id, reload]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages?.length]);

  const send = async () => {
    if (!order || !profile || !text.trim()) return;
    setSending(true);
    try {
      await postMessage(order.id, text, profile);
      setText('');
      reload(true);
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setSending(false);
    }
  };

  if (!order) return <Sheet open={false} title="" onClose={onClose}>{null}</Sheet>;
  const wa = waLink(order.buyer_phone);

  return (
    <Sheet open wide title={order.reference_code} subtitle={`${order.type === 'order' ? 'Order request' : 'Inquiry'} · ${shortDate(order.created_at)}`} onClose={onClose}>
      <div className="space-y-6">
        <div className="flex gap-4">
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#3B0A17] shrink-0">
            {order.product_image && <img src={order.product_image} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-serif text-xl">{order.product_title}</div>
            <div className="text-sm text-[#CDBBA8]">{order.brand_name}</div>
            <div className="text-sm mt-1">
              {order.selected_size} · {order.selected_color} · ×{order.quantity} · <b>{naira(order.total_amount)}</b>
            </div>
            <div className="mt-3 max-w-[220px]">
              <Select value={order.status} onChange={(e) => onStatus(order, e.target.value as OrderStatus)} aria-label="Order status">
                {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
            <div className="eyebrow-label mb-1">Buyer</div>
            <div className="font-semibold">{order.buyer_name}</div>
            <div className="text-[#CDBBA8] break-all">{order.buyer_email}</div>
            <div className="text-[#CDBBA8]">{order.buyer_phone}</div>
            <div className="flex gap-2 pt-2">
              {order.buyer_phone && <a className="btn-glass px-3 text-xs min-h-[36px] gap-1.5" href={`tel:${order.buyer_phone}`}><Phone className="w-3.5 h-3.5" /> Call</a>}
              {wa && <a className="btn-glass px-3 text-xs min-h-[36px] gap-1.5" href={wa} target="_blank" rel="noreferrer"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</a>}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
            <div className="eyebrow-label mb-1">Delivery</div>
            <div className="font-semibold">{order.delivery_state}</div>
            <div className="text-[#CDBBA8]">{order.delivery_address}</div>
            {order.notes && <div className="pt-2 text-xs text-[#8a7d6d]">Note: {order.notes}</div>}
          </div>
        </div>

        <div>
          <div className="eyebrow-label mb-3">Conversation</div>
          <div className="rounded-xl border border-white/10 bg-black/20 p-3 space-y-3 max-h-[360px] overflow-y-auto">
            {loading && !messages ? (
              <Spinner label="Loading messages…" />
            ) : !messages || messages.length === 0 ? (
              <div className="text-sm text-[#8a7d6d] text-center py-6">No messages yet.</div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={cx('max-w-[85%] rounded-2xl px-4 py-2.5 text-sm', m.sender_role === 'buyer' ? 'bg-white/10 mr-auto' : m.sender_role === 'admin' ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/40 ml-auto' : 'bg-[#7A1A33]/50 ml-auto')}>
                  <div className="text-[11px] font-bold text-[#E8CB7A] mb-0.5">
                    {m.sender_name} <span className="font-normal text-[#8a7d6d]">· {m.sender_role} · {timeAgo(m.created_at)}</span>
                  </div>
                  <div className="whitespace-pre-wrap break-words">{m.content}</div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>
          <div className="mt-3 flex gap-2 items-end">
            <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply as FITSz admin…" maxLength={4000}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(); }} />
            <Button variant="gold" onClick={send} loading={sending} disabled={!text.trim()} aria-label="Send"><Send className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>
    </Sheet>
  );
};

/* ---------- Page ---------- */
const Orders: React.FC = () => {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(listOrders, []);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const ch = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders_inquiries' }, () => reload(true))
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [reload]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data || []).filter((o) => {
      if (status && o.status !== status) return false;
      if (type && o.type !== type) return false;
      if (!s) return true;
      return [o.reference_code, o.buyer_name, o.buyer_email, o.brand_name, o.product_title].some((v) => (v || '').toLowerCase().includes(s));
    });
  }, [data, q, status, type]);

  const open = rows.find((o) => o.id === openId) || (data || []).find((o) => o.id === openId) || null;

  const changeStatus = async (o: OrderRow, next: OrderStatus) => {
    const prev = data!;
    setData(prev.map((x) => (x.id === o.id ? { ...x, status: next } : x)));
    try {
      await setOrderStatus(o.id, next);
      toast.success(`${o.reference_code} → ${next.replace('_', ' ')}`);
    } catch (e) {
      setData(prev);
      toast.error(friendlyError(e));
    }
  };

  return (
    <div>
      <PageHeader title="Orders & inquiries" subtitle="Every order request and inquiry across all brands. Updates live." />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7d6d]" />
          <Input className="pl-10" placeholder="Search reference, buyer, brand…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select className="max-w-[180px]" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">Any status</option>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
        <Select className="max-w-[160px]" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
          <option value="">Orders + inquiries</option>
          <option value="order">Orders</option>
          <option value="inquiry">Inquiries</option>
        </Select>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} onRetry={() => reload()} /></div>}

      <Card className="overflow-hidden">
        {loading && !data ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState title={data?.length ? 'No matches' : 'No orders yet'} hint={data?.length ? 'Try a different search or filter.' : 'When a shopper sends an order request or inquiry it appears here instantly.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.14em] text-[#8a7d6d] border-b border-white/10">
                  <th className="px-4 py-3 font-bold">Reference</th>
                  <th className="px-4 py-3 font-bold">Product</th>
                  <th className="px-4 py-3 font-bold">Brand</th>
                  <th className="px-4 py-3 font-bold">Buyer</th>
                  <th className="px-4 py-3 font-bold">Total</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((o) => (
                  <tr key={o.id} onClick={() => setOpenId(o.id)} className="hover:bg-white/[0.04] cursor-pointer">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{o.reference_code}</div>
                      <Badge tone={o.type === 'order' ? 'gold' : 'grey'}>{o.type}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#3B0A17] shrink-0">
                          {o.product_image && <img src={o.product_image} alt="" className="w-full h-full object-cover" loading="lazy" />}
                        </div>
                        <div className="min-w-0 max-w-[220px] truncate">{o.product_title}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#CDBBA8]">{o.brand_name}</td>
                    <td className="px-4 py-3">
                      <div>{o.buyer_name}</div>
                      <div className="text-xs text-[#8a7d6d]">{o.delivery_state}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{naira(o.total_amount)}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <Select className="!min-h-[36px] !py-1.5 text-xs" value={o.status} onChange={(e) => changeStatus(o, e.target.value as OrderStatus)} aria-label={`Status of ${o.reference_code}`}>
                        {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#8a7d6d] whitespace-nowrap">
                      <Badge tone={statusTone(o.status)} className="mr-2 hidden">{o.status}</Badge>
                      {timeAgo(o.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <OrderSheet order={open} onClose={() => setOpenId(null)} onStatus={changeStatus} />
    </div>
  );
};

export default Orders;
