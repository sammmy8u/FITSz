import React, { useEffect } from 'react';
import { BadgeCheck, Package, Shirt, Store, Users, UserX } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Link } from '../../shared/router';
import { useAsync } from '../../shared/hooks';
import { Badge, Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner, useToast } from '../../shared/ui';
import { friendlyError, naira, timeAgo } from '../../shared/db';
import { loadOverview, updateBrand } from '../data';

const Stat: React.FC<{
  icon: React.ElementType; label: string; value: number; sub?: string; to: string; alert?: boolean;
}> = ({ icon: Icon, label, value, sub, to, alert }) => (
  <Link to={to} className="block">
    <Card className="p-5 h-full hover:border-[#D4AF37]/60 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#CDBBA8]">{label}</span>
        <Icon className="w-4 h-4 text-[#D4AF37]" />
      </div>
      <div className="font-serif text-4xl mt-3 text-[#F4EBDD]">{value}</div>
      {sub && <div className={`text-xs mt-1 ${alert ? 'text-[#E8CB7A] font-semibold' : 'text-[#8a7d6d]'}`}>{sub}</div>}
    </Card>
  </Link>
);

const Overview: React.FC = () => {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(loadOverview, []);

  // live refresh when something changes
  useEffect(() => {
    const ch = supabase
      .channel('admin-overview')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders_inquiries' }, () => reload(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'brands' }, () => reload(true))
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [reload]);

  const verify = async (id: string) => {
    try {
      await updateBrand(id, { verified: true });
      toast.success('Brand verified');
      reload(true);
    } catch (e) {
      toast.error(friendlyError(e));
    }
  };

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorBanner message={error} onRetry={() => reload()} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader title="Overview" subtitle="Everything happening on FITSz at a glance." />
      {error && <div className="mb-4"><ErrorBanner message={error} onRetry={() => reload()} /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Store} label="Brands" value={data.brands} sub={data.unverified ? `${data.unverified} not verified yet` : 'All verified'} alert={data.unverified > 0} to="/admin/brands" />
        <Stat icon={Shirt} label="Products" value={data.products} to="/admin/products" />
        <Stat icon={Package} label="Orders & inquiries" value={data.orders} sub={data.newOrders ? `${data.newOrders} waiting for a response` : 'Nothing waiting'} alert={data.newOrders > 0} to="/admin/orders" />
        <Stat icon={Users} label="Users" value={data.users} sub={`${data.owners} brand owners`} to="/admin/users" />
      </div>

      {(data.unclaimed > 0 || data.suspended > 0) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {data.unclaimed > 0 && <Badge tone="gold"><UserX className="w-3 h-3" /> {data.unclaimed} unclaimed brand{data.unclaimed > 1 ? 's' : ''} (no owner yet)</Badge>}
          {data.suspended > 0 && <Badge tone="red">{data.suspended} suspended</Badge>}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl">Waiting for verification</h2>
            <Link to="/admin/brands" className="text-xs text-[#E8CB7A] hover:underline">All brands →</Link>
          </div>
          {data.pendingBrands.length === 0 ? (
            <EmptyState title="All caught up" hint="Every brand has been verified." />
          ) : (
            <ul className="divide-y divide-white/10">
              {data.pendingBrands.map((b) => (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-[#3B0A17] flex items-center justify-center text-xs font-bold text-[#E8CB7A] shrink-0">
                    {b.logo_url ? <img src={b.logo_url} alt="" className="w-full h-full object-cover" /> : b.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{b.name}</div>
                    <div className="text-xs text-[#8a7d6d]">{b.vendor_id ? 'Signed up ' : 'Created by you '}{timeAgo(b.created_at)}</div>
                  </div>
                  <Button size="sm" variant="gold" onClick={() => verify(b.id)}>
                    <BadgeCheck className="w-3.5 h-3.5" /> Verify
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl">Latest orders</h2>
            <Link to="/admin/orders" className="text-xs text-[#E8CB7A] hover:underline">All orders →</Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <EmptyState title="No orders yet" hint="Orders and inquiries from shoppers will show up here live." />
          ) : (
            <ul className="divide-y divide-white/10">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{o.product_title}</div>
                    <div className="text-xs text-[#8a7d6d] truncate">{o.brand_name} · {o.buyer_name} · {timeAgo(o.created_at)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{naira(o.total_amount)}</div>
                    <Badge tone={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'red' : 'gold'}>{o.status.replace('_', ' ')}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Overview;
