import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAsync } from '../../shared/hooks';
import { useSession } from '../../shared/session';
import { Badge, Card, ConfirmDialog, EmptyState, ErrorBanner, Input, PageHeader, Select, Spinner, useToast } from '../../shared/ui';
import { ProfileRow, Role, friendlyError, shortDate } from '../../shared/db';
import { listBrands, listProfiles, setRole } from '../data';

const roleTone = (r: Role) => (r === 'admin' ? 'burgundy' : r === 'vendor' ? 'gold' : 'grey');

const UsersPage: React.FC = () => {
  const toast = useToast();
  const { userId, refreshProfile } = useSession();
  const { data, loading, error, reload } = useAsync(async () => {
    const [profiles, brands] = await Promise.all([listProfiles(), listBrands()]);
    return { profiles, brandOf: new Map(brands.filter((b) => b.vendor_id).map((b) => [b.vendor_id as string, b.name])) };
  }, []);

  const [q, setQ] = useState('');
  const [role, setRoleFilter] = useState('');
  const [pending, setPending] = useState<{ user: ProfileRow; role: Role } | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data?.profiles || []).filter((u) => {
      if (role && u.role !== role) return false;
      return !s || u.email.toLowerCase().includes(s) || (u.full_name || '').toLowerCase().includes(s);
    });
  }, [data, q, role]);

  const apply = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await setRole(pending.user.id, pending.role);
      toast.success(`${pending.user.email} is now ${pending.role}`);
      setPending(null);
      reload(true);
      if (pending.user.id === userId) refreshProfile();
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Users" subtitle="Everyone who has signed up. Brand owners are linked to their brand." />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7d6d]" />
          <Input className="pl-10" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select className="max-w-[180px]" value={role} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="buyer">Shoppers</option>
          <option value="vendor">Brand owners</option>
          <option value="admin">Admins</option>
        </Select>
        <span className="text-xs text-[#8a7d6d]">{rows.length} of {data?.profiles.length ?? 0}</span>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} onRetry={() => reload()} /></div>}

      <Card className="overflow-hidden">
        {loading && !data ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState title="No users found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.14em] text-[#8a7d6d] border-b border-white/10">
                  <th className="px-4 py-3 font-bold">User</th>
                  <th className="px-4 py-3 font-bold">Phone</th>
                  <th className="px-4 py-3 font-bold">Brand</th>
                  <th className="px-4 py-3 font-bold">Joined</th>
                  <th className="px-4 py-3 font-bold">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{u.full_name || '—'} {u.id === userId && <Badge tone="gold" className="ml-1">You</Badge>}</div>
                      <div className="text-xs text-[#8a7d6d]">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 text-[#CDBBA8]">{u.phone || '—'}</td>
                    <td className="px-4 py-3 text-[#CDBBA8]">{data?.brandOf.get(u.id) || '—'}</td>
                    <td className="px-4 py-3 text-xs text-[#8a7d6d] whitespace-nowrap">{shortDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Badge tone={roleTone(u.role)} className="hidden sm:inline-flex">{u.role}</Badge>
                        <Select
                          className="!min-h-[36px] !py-1.5 text-xs max-w-[140px]"
                          value={u.role}
                          disabled={u.id === userId}
                          title={u.id === userId ? "You can't change your own role" : undefined}
                          onChange={(e) => setPending({ user: u, role: e.target.value as Role })}
                          aria-label={`Role of ${u.email}`}
                        >
                          <option value="buyer">Shopper</option>
                          <option value="vendor">Brand owner</option>
                          <option value="admin">Admin</option>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!pending}
        busy={busy}
        danger={pending?.role === 'admin'}
        title={`Change role to ${pending?.role}?`}
        confirmLabel="Change role"
        message={
          pending?.role === 'admin' ? (
            <>
              <b>{pending.user.email}</b> will get <b>full control</b> of FITSz: every brand, product, order and user. Only do this for people you fully trust.
            </>
          ) : (
            <>
              <b>{pending?.user.email}</b> will become a <b>{pending?.role === 'vendor' ? 'brand owner' : 'shopper'}</b>.
            </>
          )
        }
        onConfirm={apply}
        onCancel={() => setPending(null)}
      />
    </div>
  );
};

export default UsersPage;
