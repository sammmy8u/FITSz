import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Shirt, Trash2, UserCog } from 'lucide-react';
import { useAsync } from '../../shared/hooks';
import { navigate } from '../../shared/router';
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorBanner, Input, PageHeader, Sheet, Spinner, Toggle, cx, useToast,
} from '../../shared/ui';
import { BrandRow, ProfileRow, friendlyError, shortDate } from '../../shared/db';
import BrandForm from '../../shared/BrandForm';
import { assignOwner, deleteBrand, listBrands, listProfiles, updateBrand } from '../data';

type Filter = 'all' | 'unverified' | 'featured' | 'suspended' | 'unclaimed';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unverified', label: 'Not verified' },
  { id: 'featured', label: 'Featured' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'unclaimed', label: 'No owner yet' },
];

/* ---------- Assign owner ---------- */
const AssignOwner: React.FC<{
  brand: BrandRow | null; users: ProfileRow[]; takenBy: Map<string, string>; onClose: () => void; onDone: () => void;
}> = ({ brand, users, takenBy, onClose, onDone }) => {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<ProfileRow | null>(null);
  const [busy, setBusy] = useState(false);

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return users
      .filter((u) => u.id !== brand?.vendor_id && !takenBy.has(u.id))
      .filter((u) => !s || u.email.toLowerCase().includes(s) || (u.full_name || '').toLowerCase().includes(s))
      .slice(0, 8);
  }, [q, users, brand, takenBy]);

  const run = async (userId: string | null) => {
    if (!brand) return;
    setBusy(true);
    try {
      await assignOwner(brand.id, userId);
      toast.success(userId ? 'Owner assigned' : 'Owner removed');
      onDone();
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const current = users.find((u) => u.id === brand?.vendor_id);

  return (
    <Sheet open={!!brand} title="Brand owner" subtitle={brand?.name} onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Close</Button>
          <Button variant="gold" disabled={!picked} loading={busy} onClick={() => run(picked!.id)}>
            Make {picked ? (picked.full_name || picked.email) : 'selected user'} the owner
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <p className="text-sm text-[#CDBBA8] leading-relaxed">
          The owner signs in on the normal site and manages this brand from their studio. Their account becomes a
          Brand Owner, and any orders already received for this brand move to them.
          The person must have signed up first.
        </p>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
          <div className="text-xs uppercase tracking-wider text-[#8a7d6d] mb-1">Current owner</div>
          {current ? (
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{current.full_name || '—'}</div>
                <div className="text-xs text-[#CDBBA8]">{current.email}</div>
              </div>
              <Button size="sm" variant="danger" loading={busy} onClick={() => run(null)}>Remove owner</Button>
            </div>
          ) : (
            <div className="text-[#E8CB7A]">No owner yet — you manage this brand.</div>
          )}
        </div>

        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7d6d]" />
            <Input className="pl-10" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {matches.length === 0 ? (
            <div className="text-sm text-[#8a7d6d] py-3">No matching users without a brand. Ask them to sign up first.</div>
          ) : (
            <ul className="space-y-2">
              {matches.map((u) => (
                <li key={u.id}>
                  <button
                    onClick={() => setPicked(u)}
                    className={cx(
                      'w-full text-left rounded-xl border px-4 py-3 transition-colors',
                      picked?.id === u.id ? 'border-[#D4AF37] bg-[#D4AF37]/10' : 'border-white/10 hover:border-[#D4AF37]/50',
                    )}
                  >
                    <div className="text-sm font-semibold">{u.full_name || '—'} <Badge className="ml-1">{u.role}</Badge></div>
                    <div className="text-xs text-[#CDBBA8]">{u.email}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Sheet>
  );
};

/* ---------- Page ---------- */
const Brands: React.FC = () => {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(async () => {
    const [brands, profiles] = await Promise.all([listBrands(), listProfiles()]);
    return { brands, profiles };
  }, []);

  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<BrandRow | 'new' | null>(null);
  const [assigning, setAssigning] = useState<BrandRow | null>(null);
  const [deleting, setDeleting] = useState<BrandRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const users = data?.profiles || [];
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const ownedBy = useMemo(() => {
    const m = new Map<string, string>(); // userId -> brandId
    (data?.brands || []).forEach((b) => b.vendor_id && m.set(b.vendor_id, b.id));
    return m;
  }, [data]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data?.brands || []).filter((b) => {
      if (filter === 'unverified' && b.verified) return false;
      if (filter === 'featured' && !b.featured) return false;
      if (filter === 'suspended' && !b.suspended) return false;
      if (filter === 'unclaimed' && b.vendor_id) return false;
      if (!s) return true;
      return b.name.toLowerCase().includes(s) || b.slug.includes(s) || (b.email || '').toLowerCase().includes(s);
    });
  }, [data, q, filter]);

  const flag = async (b: BrandRow, key: 'verified' | 'featured' | 'suspended', value: boolean) => {
    const prev = data!.brands;
    setData({ ...data!, brands: prev.map((x) => (x.id === b.id ? { ...x, [key]: value } : x)) });
    try {
      await updateBrand(b.id, { [key]: value });
      toast.success(`${b.name}: ${key} ${value ? 'on' : 'off'}`);
    } catch (e) {
      setData({ ...data!, brands: prev });
      toast.error(friendlyError(e));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteBrand(deleting.id);
      toast.success(`${deleting.name} deleted`);
      setDeleting(null);
      reload(true);
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setDeleteBusy(false);
    }
  };

  const productCount = (b: BrandRow) => b.products?.[0]?.count ?? 0;

  return (
    <div>
      <PageHeader
        title="Brands"
        subtitle="Create brands, verify them, feature them, or suspend them."
        actions={<Button variant="gold" onClick={() => setEditing('new')}><Plus className="w-4 h-4" /> New brand</Button>}
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7d6d]" />
          <Input className="pl-10" placeholder="Search brands…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cx(
                'rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors min-h-[36px]',
                filter === f.id ? 'bg-[#D4AF37] text-[#0A0506] border-[#D4AF37]' : 'bg-white/5 text-[#CDBBA8] border-white/15 hover:border-[#D4AF37]/50',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} onRetry={() => reload()} /></div>}

      <Card className="overflow-hidden">
        {loading && !data ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState
            title={data?.brands.length ? 'No brands match' : 'No brands yet'}
            hint={data?.brands.length ? 'Try a different search or filter.' : 'Create your first launch brand, then add its products.'}
            action={!data?.brands.length && <Button variant="gold" onClick={() => setEditing('new')}><Plus className="w-4 h-4" /> New brand</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.14em] text-[#8a7d6d] border-b border-white/10">
                  <th className="px-4 py-3 font-bold">Brand</th>
                  <th className="px-4 py-3 font-bold">Owner</th>
                  <th className="px-4 py-3 font-bold text-center">Products</th>
                  <th className="px-4 py-3 font-bold text-center">Verified</th>
                  <th className="px-4 py-3 font-bold text-center">Featured</th>
                  <th className="px-4 py-3 font-bold text-center">Suspended</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((b) => {
                  const owner = b.vendor_id ? userById.get(b.vendor_id) : null;
                  return (
                    <tr key={b.id} className={cx('hover:bg-white/[0.03]', b.suspended && 'opacity-60')}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#3B0A17] flex items-center justify-center text-xs font-bold text-[#E8CB7A] shrink-0">
                            {b.logo_url ? <img src={b.logo_url} alt="" className="w-full h-full object-cover" loading="lazy" /> : b.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{b.name}</div>
                            <div className="text-xs text-[#8a7d6d] truncate">/{b.slug} · added {shortDate(b.created_at)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {b.vendor_id ? (
                          <div className="min-w-0">
                            <div className="truncate max-w-[200px]">{owner?.full_name || '—'}</div>
                            <div className="text-xs text-[#8a7d6d] truncate max-w-[200px]">{owner?.email || b.vendor_id}</div>
                          </div>
                        ) : (
                          <Badge tone="gold">No owner yet</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => navigate(`/admin/products?brand=${b.id}`)}
                          className="inline-flex items-center gap-1 text-[#E8CB7A] hover:underline"
                          title="View this brand's products"
                        >
                          <Shirt className="w-3.5 h-3.5" /> {productCount(b)}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center"><Toggle checked={b.verified} onChange={(v) => flag(b, 'verified', v)} label={`Verified: ${b.name}`} /></td>
                      <td className="px-4 py-3 text-center"><Toggle checked={b.featured} onChange={(v) => flag(b, 'featured', v)} label={`Featured: ${b.name}`} /></td>
                      <td className="px-4 py-3 text-center"><Toggle checked={b.suspended} onChange={(v) => flag(b, 'suspended', v)} label={`Suspended: ${b.name}`} /></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" onClick={() => setEditing(b)} title="Edit"><Pencil className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => setAssigning(b)} title="Assign owner"><UserCog className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => setDeleting(b)} title="Delete" className="hover:text-[#E7A3A3]"><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <BrandForm
        open={editing !== null}
        brand={editing === 'new' || editing === null ? null : editing}
        mode="admin"
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          reload(true);
        }}
      />

      <AssignOwner
        brand={assigning}
        users={users}
        takenBy={ownedBy}
        onClose={() => setAssigning(null)}
        onDone={() => {
          setAssigning(null);
          reload(true);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        danger
        busy={deleteBusy}
        title={`Delete ${deleting?.name}?`}
        confirmLabel="Delete brand"
        message={
          <>
            This permanently deletes the brand, <b>all of its products</b>, and its order history. This cannot be undone.
            If you only want to hide it from the shop, use <b>Suspended</b> instead.
          </>
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default Brands;
