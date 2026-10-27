import React, { useMemo, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserProfile, UserRole } from '../types';
import { Chip, EmptyState, StatusBadge, selectCls, timeAgo } from './ui';

interface UsersTabProps {
  profiles: UserProfile[];
  error: string | null;
  onReload: () => Promise<void>;
}

export const UsersTab: React.FC<UsersTabProps> = ({ profiles, error, onReload }) => {
  const { currentUser, brands, adminSetUserRole } = useStore();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<'all' | UserRole>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (role !== 'all' && p.role !== role) return false;
      if (!q) return true;
      return [p.fullName, p.email, p.phone || ''].some((x) => x.toLowerCase().includes(q));
    });
  }, [profiles, query, role]);

  const change = async (p: UserProfile, next: UserRole) => {
    if (next === p.role) return;
    const msg =
      next === 'admin'
        ? `Make ${p.email} an ADMIN?\n\nAdmins can edit and delete anything on FITSz.`
        : p.role === 'admin'
        ? `Remove admin rights from ${p.email}?`
        : `Change ${p.email} to ${next}?`;
    if (!window.confirm(msg)) return;
    setBusyId(p.id);
    try {
      await adminSetUserRole(p.id, next);
      await onReload();
    } catch {
      /* the store already showed the error */
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center glass-pill px-4 py-2 border-[#D4AF37]/30 text-xs w-full lg:w-80">
          <Search className="w-4 h-4 text-[#D4AF37] mr-2 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {(['all', 'buyer', 'vendor', 'admin'] as const).map((r) => (
            <Chip key={r} active={role === r} onClick={() => setRole(r)}>
              {r === 'all' ? 'Everyone' : r === 'buyer' ? 'Shoppers' : r === 'vendor' ? 'Brand owners' : 'Admins'}
            </Chip>
          ))}
          <button onClick={() => onReload()} className="btn-glass px-4 text-xs gap-1.5 min-h-[36px]">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-[#E7A3A3]">{error}</p>}

      {rows.length === 0 ? (
        <EmptyState title="No accounts match" text="People appear here the moment they sign up." />
      ) : (
        <div className="glass-card rounded-[28px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-3.5 px-5">Person</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((p) => {
                  const brand = brands.find((b) => b.id === p.brandId || b.vendorId === p.id);
                  const isSelf = p.id === currentUser?.id;
                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                            {p.avatarUrl && <img src={p.avatarUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <div className="font-semibold text-sm">
                              {p.fullName} {isSelf && <StatusBadge tone="gold">you</StatusBadge>}
                            </div>
                            <div className="text-[11px] text-[#CDBBA8]">{p.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#CDBBA8]">{p.phone || '-'}</td>
                      <td className="py-3 px-4 text-[#CDBBA8]">{brand?.name || '-'}</td>
                      <td className="py-3 px-4 text-[#CDBBA8]">{timeAgo(p.created_at)}</td>
                      <td className="py-3 px-5">
                        <select
                          className={selectCls + ' !py-1.5 !text-xs max-w-[150px]'}
                          value={p.role}
                          disabled={isSelf || busyId === p.id}
                          title={isSelf ? 'You cannot change your own role' : undefined}
                          onChange={(e) => change(p, e.target.value as UserRole)}
                        >
                          <option value="buyer" className="bg-[#1A0A0F]">Shopper</option>
                          <option value="vendor" className="bg-[#1A0A0F]">Brand owner</option>
                          <option value="admin" className="bg-[#1A0A0F]">Admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
