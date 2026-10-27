import React, { useMemo, useRef, useState } from 'react';
import { Plus, Search, Sparkles, CheckCircle2, ExternalLink, Pencil, PackagePlus, UserCheck, UserX } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Brand, UserProfile } from '../types';
import { ImageUploader } from '../components/ImageUploader';
import { NIGERIAN_STATES } from '../data/initialData';
import {
  Chip,
  EmptyState,
  Field,
  ModalShell,
  PRODUCT_CATEGORIES,
  Section,
  StatusBadge,
  Toggle,
  inputCls,
  selectCls,
  slugify,
} from './ui';

type BrandFilter = 'all' | 'unverified' | 'unclaimed' | 'suspended' | 'featured';

interface BrandsTabProps {
  profiles: UserProfile[];
  onAddProduct: (brandId: string) => void;
}

export const BrandsTab: React.FC<BrandsTabProps> = ({ profiles, onAddProduct }) => {
  const { brands, products, toggleBrandVerified, toggleBrandFeatured, toggleBrandSuspended, setSelectedBrand, setActiveView } =
    useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BrandFilter>('all');
  const [editing, setEditing] = useState<Brand | 'new' | null>(null);

  const ownerEmail = (b: Brand) => (b.vendorId ? profiles.find((p) => p.id === b.vendorId)?.email || 'Account owner' : null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (filter === 'unverified' && b.verified) return false;
      if (filter === 'unclaimed' && b.vendorId) return false;
      if (filter === 'suspended' && !b.suspended) return false;
      if (filter === 'featured' && !b.featured) return false;
      if (!q) return true;
      return [b.name, b.location, b.state, b.email, b.instagram, ownerEmail(b) || ''].some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [brands, query, filter, profiles]);

  const safely = (fn: () => Promise<void>) => () => {
    fn().catch(() => {
      /* the store already showed the error */
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center glass-pill px-4 py-2 border-[#D4AF37]/30 text-xs w-full lg:w-80">
          <Search className="w-4 h-4 text-[#D4AF37] mr-2 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brands, owners, Instagram..."
            className="w-full bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {(['all', 'unverified', 'unclaimed', 'suspended', 'featured'] as BrandFilter[]).map((f) => (
            <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f === 'unclaimed' ? 'No owner yet' : f[0].toUpperCase() + f.slice(1)}
            </Chip>
          ))}
          <button onClick={() => setEditing('new')} className="btn-gold px-5 text-xs uppercase tracking-wider gap-1.5 min-h-[40px]">
            <Plus className="w-4 h-4" /> New brand
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={brands.length === 0 ? 'No brands yet' : 'No brands match'}
          text={
            brands.length === 0
              ? 'Create your launch brands here. They appear on the public site right away, and you can hand each one to its owner later.'
              : 'Try a different search or filter.'
          }
          action={
            brands.length === 0 && (
              <button onClick={() => setEditing('new')} className="btn-gold px-6 text-xs uppercase tracking-wider">
                Create the first brand
              </button>
            )
          }
        />
      ) : (
        <div className="glass-card rounded-[28px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-3.5 px-5">Brand</th>
                  <th className="py-3.5 px-4">Owner</th>
                  <th className="py-3.5 px-4 text-center">Pieces</th>
                  <th className="py-3.5 px-4 text-center">Verified</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((b) => (
                  <tr key={b.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-10 h-10 rounded-full border border-[#D4AF37]/40 overflow-hidden bg-[#1E080F] shrink-0">
                          <img src={b.logoUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-serif font-bold text-sm">{b.name}</div>
                          <div className="text-[11px] text-[#CDBBA8]">
                            {[b.location, b.state].filter(Boolean).join(', ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {b.vendorId ? (
                        <span className="inline-flex items-center gap-1 text-[#CDBBA8]">
                          <UserCheck className="w-3.5 h-3.5 text-[#7FE0A8]" /> {ownerEmail(b)}
                        </span>
                      ) : (
                        <StatusBadge tone="warn">No owner yet</StatusBadge>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center text-[#CDBBA8]">{products.filter((p) => p.brandId === b.id).length}</td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={safely(() => toggleBrandVerified(b.id))}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-bold text-[11px] transition ${
                          b.verified ? 'bg-[#D4AF37] text-[#0A0506]' : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> {b.verified ? 'Verified' : 'Verify'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={safely(() => toggleBrandFeatured(b.id))}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-bold text-[11px] transition ${
                          b.featured
                            ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                            : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" /> {b.featured ? 'Featured' : 'Feature'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={safely(() => toggleBrandSuspended(b.id))}
                        title={b.suspended ? 'Click to make it visible again' : 'Click to hide this brand from the public site'}
                      >
                        <StatusBadge tone={b.suspended ? 'bad' : 'good'}>{b.suspended ? 'Hidden' : 'Live'}</StatusBadge>
                      </button>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setEditing(b)} className="p-2 rounded-full hover:bg-white/10 text-[#D4AF37]" title="Edit brand">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => onAddProduct(b.id)} className="p-2 rounded-full hover:bg-white/10 text-[#D4AF37]" title="Add a product">
                          <PackagePlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBrand(b);
                            setActiveView('brands');
                          }}
                          className="p-2 rounded-full hover:bg-white/10 text-[#D4AF37]"
                          title="View on the public site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && <BrandForm brand={editing === 'new' ? null : editing} profiles={profiles} onClose={() => setEditing(null)} />}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------

const BrandForm: React.FC<{ brand: Brand | null; profiles: UserProfile[]; onClose: () => void }> = ({ brand, profiles, onClose }) => {
  const { adminCreateBrand, updateBrandProfile, adminDeleteBrand, adminAssignBrandOwner, products } = useStore();
  const isNew = !brand;
  // new brands get their id now, so photos uploaded before saving land in the brand's own folder
  const draftId = useRef<string>(brand?.id || crypto.randomUUID());

  const [v, setV] = useState({
    name: brand?.name || '',
    slug: brand?.slug || '',
    tagline: brand?.tagline || '',
    bio: brand?.bio || '',
    logoUrl: brand?.logoUrl || '',
    bannerUrl: brand?.bannerUrl || '',
    location: brand?.location || 'Lagos',
    state: brand?.state || 'Lagos State',
    email: brand?.email || '',
    phone: brand?.phone || '',
    whatsapp: brand?.whatsapp || '',
    instagram: brand?.instagram || '',
    website: brand?.website || '',
    tier: brand?.tier || 'upcoming',
    aesthetic: brand?.aesthetic || '',
    foundedYear: brand?.foundedYear || new Date().getFullYear(),
    categories: brand?.categories || ([] as string[]),
    verified: brand?.verified ?? true,
    featured: brand?.featured ?? false,
    suspended: brand?.suspended ?? false,
  });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ownerInput, setOwnerInput] = useState('');
  const [ownerBusy, setOwnerBusy] = useState(false);

  const set = <K extends keyof typeof v>(key: K, value: (typeof v)[K]) => setV((prev) => ({ ...prev, [key]: value }));
  const currentOwner = brand?.vendorId ? profiles.find((p) => p.id === brand.vendorId) : null;
  const productCount = brand ? products.filter((p) => p.brandId === brand.id).length : 0;

  const save = async () => {
    if (!v.name.trim()) {
      setErr('Give the brand a name.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const clean = {
        ...v,
        name: v.name.trim(),
        slug: slugify(v.slug || v.name),
        website: v.website.trim(),
        whatsapp: v.whatsapp.trim() || v.phone.trim(),
        // blank photos fall back to the site's default artwork on the public pages
        logoUrl: v.logoUrl,
        bannerUrl: v.bannerUrl,
        foundedYear: Number(v.foundedYear) || new Date().getFullYear(),
        country: 'Nigeria',
      };
      if (isNew) {
        await adminCreateBrand({ ...clean, id: draftId.current, vendorId: null });
      } else {
        await updateBrandProfile(brand!.id, clean);
      }
      onClose();
    } catch (e: any) {
      setErr(e?.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const assign = async (email: string | null) => {
    if (!brand) return;
    setOwnerBusy(true);
    setErr(null);
    try {
      await adminAssignBrandOwner(brand.id, email);
      setOwnerInput('');
      onClose();
    } catch (e: any) {
      setErr(e?.message || 'Could not change the owner.');
    } finally {
      setOwnerBusy(false);
    }
  };

  const remove = async () => {
    if (!brand) return;
    const ok = window.confirm(
      `Permanently delete "${brand.name}"?\n\nThis also deletes its ${productCount} product(s) and ALL of its orders and chats. This cannot be undone.\n\nTip: use "Hidden" to take a brand off the site without deleting anything.`
    );
    if (!ok) return;
    try {
      await adminDeleteBrand(brand.id);
      onClose();
    } catch (e: any) {
      setErr(e?.message || 'Could not delete.');
    }
  };

  return (
    <ModalShell
      title={isNew ? 'New brand' : `Edit ${brand!.name}`}
      subtitle={
        isNew
          ? 'It goes live on the public site as soon as you save. No sign-up needed from the brand.'
          : 'Changes show on the public site straight away.'
      }
      onClose={onClose}
      footer={
        <>
          {err && <span className="mr-auto text-xs text-[#E7A3A3] max-w-md">{err}</span>}
          <button onClick={onClose} className="btn-glass px-5 text-xs uppercase tracking-wider">
            Cancel
          </button>
          <button onClick={save} disabled={saving} className="btn-gold px-7 text-xs uppercase tracking-wider disabled:opacity-60">
            {saving ? 'Saving...' : isNew ? 'Create brand' : 'Save changes'}
          </button>
        </>
      }
    >
      <Section title="Identity">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Brand name" required>
            <input
              className={inputCls}
              value={v.name}
              onChange={(e) => {
                set('name', e.target.value);
                if (!slugTouched) set('slug', slugify(e.target.value));
              }}
              placeholder="e.g. Severe Nature"
            />
          </Field>
          <Field label="Web address" hint={`fitsz.ng/brands/${slugify(v.slug) || '...'}`}>
            <input
              className={inputCls}
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set('slug', e.target.value);
              }}
            />
          </Field>
          <Field label="Tagline" className="sm:col-span-2">
            <input className={inputCls} value={v.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="One short line about the brand" />
          </Field>
          <Field label="About the brand" className="sm:col-span-2">
            <textarea className={inputCls + ' min-h-[96px]'} value={v.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Their story, style and what makes them different." />
          </Field>
          <Field label="Style / aesthetic">
            <input className={inputCls} value={v.aesthetic} onChange={(e) => set('aesthetic', e.target.value)} placeholder="Streetwear, Native fusion..." />
          </Field>
          <Field label="Founded">
            <input className={inputCls} type="number" value={v.foundedYear} onChange={(e) => set('foundedYear', Number(e.target.value))} />
          </Field>
        </div>
      </Section>

      <Section title="Photos">
        <div className="grid sm:grid-cols-[auto_1fr] gap-5 items-start">
          <Field label="Logo">
            <ImageUploader brandId={draftId.current} value={v.logoUrl ? [v.logoUrl] : []} onChange={(u) => set('logoUrl', u[0] || '')} label="Logo" />
          </Field>
          <Field label="Banner" hint="Wide photo shown at the top of the brand page.">
            <ImageUploader brandId={draftId.current} value={v.bannerUrl ? [v.bannerUrl] : []} onChange={(u) => set('bannerUrl', u[0] || '')} shape="wide" label="Banner" />
          </Field>
        </div>
      </Section>

      <Section title="How shoppers reach them">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="WhatsApp number" hint="With country code, e.g. +234 801 234 5678">
            <input className={inputCls} value={v.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={v.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Email">
            <input className={inputCls} type="email" value={v.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field label="Instagram" hint="e.g. @severenature">
            <input className={inputCls} value={v.instagram} onChange={(e) => set('instagram', e.target.value)} />
          </Field>
          <Field label="Website" className="sm:col-span-2">
            <input className={inputCls} value={v.website} onChange={(e) => set('website', e.target.value)} placeholder="https://..." />
          </Field>
          <Field label="City / area">
            <input className={inputCls} value={v.location} onChange={(e) => set('location', e.target.value)} />
          </Field>
          <Field label="State">
            <select className={selectCls} value={v.state} onChange={(e) => set('state', e.target.value)}>
              {[...new Set([v.state, ...NIGERIAN_STATES])].map((s) => (
                <option key={s} value={s} className="bg-[#1A0A0F]">
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section title="What they sell">
        <div className="flex flex-wrap gap-2">
          {PRODUCT_CATEGORIES.map((c) => (
            <Chip
              key={c}
              active={v.categories.includes(c)}
              onClick={() => set('categories', v.categories.includes(c) ? v.categories.filter((x) => x !== c) : [...v.categories, c])}
            >
              {c}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Visibility and badges">
        <div className="grid sm:grid-cols-3 gap-4">
          <Toggle checked={v.verified} onChange={(x) => set('verified', x)} label="Verified" hint="Shows the gold badge" />
          <Toggle checked={v.featured} onChange={(x) => set('featured', x)} label="Featured" hint="Highlighted on the home page" />
          <Toggle checked={!v.suspended} onChange={(x) => set('suspended', !x)} label="Live on site" hint="Off hides the brand" />
        </div>
        <Field label="Tier">
          <select className={selectCls + ' sm:max-w-xs'} value={v.tier} onChange={(e) => set('tier', e.target.value as Brand['tier'])}>
            <option value="upcoming" className="bg-[#1A0A0F]">Upcoming</option>
            <option value="established" className="bg-[#1A0A0F]">Established</option>
            <option value="atelier" className="bg-[#1A0A0F]">Atelier</option>
          </select>
        </Field>
      </Section>

      {!isNew && (
        <Section title="Who owns this brand">
          {currentOwner || brand!.vendorId ? (
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge tone="good">
                <UserCheck className="w-3 h-3" /> {currentOwner?.email || 'Account owner'}
              </StatusBadge>
              <button
                disabled={ownerBusy}
                onClick={() => {
                  if (window.confirm('Remove the owner? They will lose access to this brand. Orders stay with the brand.')) assign(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-[#E7A3A3] hover:underline"
              >
                <UserX className="w-3.5 h-3.5" /> Remove owner
              </button>
            </div>
          ) : (
            <p className="text-xs text-[#CDBBA8] leading-relaxed">
              This brand has no owner yet. Orders and messages for it come to you. When the real owner signs up on FITSz, type their sign-up email below and
              the brand, its products and its past orders move to their account.
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              className={inputCls}
              type="email"
              placeholder="owner's sign-up email"
              value={ownerInput}
              onChange={(e) => setOwnerInput(e.target.value)}
            />
            <button
              onClick={() => assign(ownerInput)}
              disabled={ownerBusy || !ownerInput.trim()}
              className="btn-glass px-5 text-xs uppercase tracking-wider disabled:opacity-50 whitespace-nowrap"
            >
              {currentOwner ? 'Give to someone else' : 'Assign owner'}
            </button>
          </div>
        </Section>
      )}

      {!isNew && (
        <div className="pt-2 border-t border-white/10">
          <button onClick={remove} className="text-xs text-[#E7A3A3] hover:underline">
            Delete this brand permanently
          </button>
        </div>
      )}
    </ModalShell>
  );
};
