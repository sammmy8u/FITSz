import React, { useEffect, useState, useCallback } from 'react';
import { LayoutDashboard, Tag, ShoppingBag, ClipboardList, Users, Loader2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserProfile } from '../types';
import { OverviewTab } from './OverviewTab';
import { BrandsTab } from './BrandsTab';
import { ProductsTab } from './ProductsTab';
import { OrdersTab } from './OrdersTab';
import { UsersTab } from './UsersTab';

type Tab = 'overview' | 'brands' | 'products' | 'orders' | 'users';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'brands', label: 'Brands', icon: Tag },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'users', label: 'Users', icon: Users },
];

export const AdminDashboard: React.FC = () => {
  const { authLoading, currentUser, isAdmin, openAuthModal, adminListProfiles } = useStore();
  const [tab, setTab] = useState<Tab>('overview');
  const [addProductBrandId, setAddProductBrandId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  const [profilesLoading, setProfilesLoading] = useState(false);

  const loadProfiles = useCallback(async () => {
    if (!isAdmin) return;
    setProfilesLoading(true);
    setProfilesError(null);
    try {
      const list = await adminListProfiles();
      setProfiles(list);
    } catch (e: unknown) {
      setProfilesError(e instanceof Error ? e.message : String(e));
    } finally {
      setProfilesLoading(false);
    }
  }, [isAdmin, adminListProfiles]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Gate: loading
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
      </div>
    );
  }

  // Gate: not signed in
  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-6 text-center">
        <h2 className="text-3xl font-serif font-bold text-[#F4EBDD]">Admin area</h2>
        <p className="text-[#CDBBA8] max-w-sm">Sign in with your admin account to manage FITSz.</p>
        <button className="btn-gold px-8" onClick={() => openAuthModal('signin')}>
          Sign in
        </button>
      </div>
    );
  }

  // Gate: not admin
  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6 text-center">
        <h2 className="text-2xl font-serif font-bold text-[#F4EBDD]">Access denied</h2>
        <p className="text-[#CDBBA8] max-w-sm">This area is for the FITSz owner only.</p>
      </div>
    );
  }

  const handleAddProduct = (brandId: string) => {
    setAddProductBrandId(brandId);
    setTab('products');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#F4EBDD]">FITSz Control</h1>
          <p className="text-sm text-[#CDBBA8] mt-0.5">Owner dashboard · {currentUser.email}</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 glass-pill p-1 w-fit max-w-full overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap ${
              tab === id
                ? 'bg-[#D4AF37] text-[#0A0506]'
                : 'text-[#CDBBA8] hover:text-[#F4EBDD] hover:bg-white/8'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {tab === 'overview' && <OverviewTab />}
        {tab === 'brands' && <BrandsTab profiles={profiles} onAddProduct={handleAddProduct} />}
        {tab === 'products' && (
          <ProductsTab
            startWithBrandId={addProductBrandId}
            onStartHandled={() => setAddProductBrandId(null)}
          />
        )}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'users' && (
          profilesLoading && profiles.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 text-[#D4AF37] animate-spin" />
            </div>
          ) : (
            <UsersTab profiles={profiles} error={profilesError} onReload={loadProfiles} />
          )
        )}
      </div>
    </div>
  );
};
