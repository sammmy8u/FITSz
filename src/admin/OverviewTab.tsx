import React, { useEffect, useState } from 'react';
import { ShoppingBag, Tag, Users, AlertTriangle, CheckCircle, XCircle, Loader2, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { formatNaira, StatusBadge, timeAgo } from './ui';

interface HealthResult {
  loading: boolean;
  brandsCount: number | null;
  productsCount: number | null;
  ordersCount: number | null;
  profilesCount: number | null;
  storageOk: boolean | null;
  isAdminRpc: boolean | null;
  hardeningOk: boolean | null;
  error: string | null;
}

const ZERO_UUID = '00000000-0000-0000-0000-000000000000';

export const OverviewTab: React.FC = () => {
  const { brands, products, orders, dataError } = useStore();
  const [health, setHealth] = useState<HealthResult>({
    loading: false,
    brandsCount: null,
    productsCount: null,
    ordersCount: null,
    profilesCount: null,
    storageOk: null,
    isAdminRpc: null,
    hardeningOk: null,
    error: null,
  });

  const runHealthCheck = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setHealth((h) => ({ ...h, loading: true, error: null }));
    try {
      const [
        { count: brandsCount },
        { count: productsCount },
        { count: ordersCount },
        { count: profilesCount },
        storageRes,
        adminRpc,
        hardeningRpc,
      ] = await Promise.all([
        supabase.from('brands').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.storage.from('brand-media').list('', { limit: 1 }),
        supabase.rpc('is_admin'),
        supabase.rpc('owns_brand', { _brand_id: ZERO_UUID }),
      ]);

      setHealth({
        loading: false,
        brandsCount: brandsCount ?? null,
        productsCount: productsCount ?? null,
        ordersCount: ordersCount ?? null,
        profilesCount: profilesCount ?? null,
        storageOk: !storageRes.error,
        isAdminRpc: adminRpc.data === true,
        // owns_brand with a zero UUID should return false (not an error) when hardening SQL has been run.
        // If it errors with "function does not exist", hardening hasn't been run.
        hardeningOk: hardeningRpc.error === null,
        error: null,
      });
    } catch (e: unknown) {
      setHealth((h) => ({ ...h, loading: false, error: String(e) }));
    }
  };

  useEffect(() => {
    runHealthCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived stats from context (already loaded)
  const unverifiedBrands = brands.filter((b) => !b.verified);
  const unownedBrands = brands.filter((b) => !b.vendorId);
  const openOrders = orders.filter((o) =>
    ['inquiry', 'pending', 'confirmed', 'in_production', 'shipped'].includes(o.status)
  );
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);

  const statCards = [
    { label: 'Brands', value: brands.length, icon: Tag, accent: '#D4AF37' },
    { label: 'Products', value: products.length, icon: ShoppingBag, accent: '#E8CB7A' },
    { label: 'Open orders', value: openOrders.length, icon: ShoppingBag, accent: '#F0C674' },
    { label: 'Total orders', value: orders.length, icon: Users, accent: '#CDBBA8' },
  ];

  return (
    <div className="space-y-7">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="glass-card rounded-[22px] p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#CDBBA8]">{label}</span>
              <Icon className="w-4 h-4" style={{ color: accent }} />
            </div>
            <div className="text-3xl font-serif font-bold text-[#F4EBDD]">{value}</div>
          </div>
        ))}
      </div>

      {/* Needs attention */}
      {(unverifiedBrands.length > 0 || unownedBrands.length > 0 || dataError) && (
        <div className="glass-card rounded-[22px] p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Needs attention
          </h3>
          <div className="space-y-2 text-sm text-[#F4EBDD]">
            {unverifiedBrands.length > 0 && (
              <p className="text-[#F0C674]">
                {unverifiedBrands.length} brand{unverifiedBrands.length > 1 ? 's' : ''} not yet verified:{' '}
                {unverifiedBrands.map((b) => b.name).join(', ')}
              </p>
            )}
            {unownedBrands.length > 0 && (
              <p className="text-[#CDBBA8]">
                {unownedBrands.length} brand{unownedBrands.length > 1 ? 's' : ''} have no owner yet (admin-created):{' '}
                {unownedBrands.map((b) => b.name).join(', ')}
              </p>
            )}
            {dataError && <p className="text-[#E7A3A3]">Data error: {dataError}</p>}
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="glass-card rounded-[22px] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Recent orders</h3>
        </div>
        {recentOrders.length === 0 ? (
          <p className="p-5 text-sm text-[#CDBBA8]">No orders yet. They'll appear here the moment a shopper places one.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 transition-colors">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                  <img src={o.productImage} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#F4EBDD] truncate">{o.productTitle}</div>
                  <div className="text-[11px] text-[#CDBBA8] truncate">
                    {o.referenceCode} • {o.buyerName} • {timeAgo(o.updated_at)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-[#F4EBDD]">{formatNaira(o.totalAmount)}</div>
                  <StatusBadge
                    tone={
                      o.status === 'delivered' ? 'good'
                        : o.status === 'cancelled' ? 'bad'
                        : o.status === 'pending' || o.status === 'inquiry' ? 'warn'
                        : 'gold'
                    }
                  >
                    {o.status.replace('_', ' ')}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System health */}
      <div className="glass-card rounded-[22px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">System health</h3>
          <button
            onClick={runHealthCheck}
            disabled={health.loading || !isSupabaseConfigured}
            className="btn-glass px-4 text-xs gap-1.5 min-h-[32px] disabled:opacity-50"
          >
            {health.loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {health.loading ? 'Checking…' : 'Re-check'}
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <p className="text-xs text-[#CDBBA8]">Supabase is not connected — running in demo mode.</p>
        ) : health.error ? (
          <p className="text-xs text-[#E7A3A3]">{health.error}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {[
              { label: 'Supabase connected', ok: true },
              { label: 'Admin RPC works', ok: health.isAdminRpc },
              { label: 'Hardening SQL applied', ok: health.hardeningOk },
              { label: 'brand-media bucket exists', ok: health.storageOk },
              { label: `Brands in DB (${health.brandsCount ?? '…'})`, ok: health.brandsCount !== null },
              { label: `Products in DB (${health.productsCount ?? '…'})`, ok: health.productsCount !== null },
              { label: `Orders in DB (${health.ordersCount ?? '…'})`, ok: health.ordersCount !== null },
              { label: `Profiles in DB (${health.profilesCount ?? '…'})`, ok: health.profilesCount !== null },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center gap-2.5">
                {health.loading ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#CDBBA8] animate-spin shrink-0" />
                ) : ok === null ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#CDBBA8] shrink-0" />
                ) : ok ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-[#E7A3A3] shrink-0" />
                )}
                <span className={ok === false ? 'text-[#E7A3A3]' : 'text-[#CDBBA8]'}>{label}</span>
              </div>
            ))}
          </div>
        )}

        {health.hardeningOk === false && (
          <div className="mt-2 p-3.5 rounded-xl bg-[#E7A3A3]/10 border border-[#E7A3A3]/25 text-xs text-[#E7A3A3] leading-relaxed">
            <strong>Hardening SQL not yet applied.</strong> Go to Supabase → SQL Editor and run the{' '}
            <code className="bg-white/10 px-1 rounded">fitsz-supabase-hardening.sql</code> file I delivered. Until
            then image uploads, vendor assignment and order validation won't work correctly.
          </div>
        )}
      </div>
    </div>
  );
};
