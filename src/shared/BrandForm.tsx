import React, { useMemo, useState } from 'react';
import { BrandRow, CATEGORIES, NIGERIAN_STATES, TIER_OPTIONS, Tier, friendlyError, slugify } from './db';
import { Button, ChipPicker, Field, ImageUploader, Input, Select, Sheet, Textarea, ToggleRow, useToast } from './ui';
import { supabase } from '../lib/supabase';

/**
 * Create / edit a brand. Used by the Admin area (mode="admin": can set status + tier,
 * can create brands for owners who have not signed up yet) and later by the Vendor Center
 * (mode="vendor": owners edit only their own storefront details).
 */
interface Props {
  open: boolean;
  brand: BrandRow | null; // null = create
  mode: 'admin' | 'vendor';
  ownerId?: string | null; // vendor mode: the signed-in owner
  onClose: () => void;
  onSaved: (b: BrandRow) => void;
}

const normaliseInstagram = (v: string) => {
  const t = v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '').replace(/^@/, '');
  return t ? '@' + t : '';
};
const normaliseWebsite = (v: string) => {
  const t = v.trim();
  if (!t) return '';
  return /^https?:\/\//i.test(t) ? t : 'https://' + t;
};

const BrandForm: React.FC<Props> = ({ open, brand, mode, ownerId, onClose, onSaved }) => {
  const toast = useToast();
  const isNew = !brand;
  const newId = useMemo(() => (open ? crypto.randomUUID() : ''), [open]);
  const id = brand?.id || newId;

  const init = () => ({
    name: brand?.name || '',
    slug: brand?.slug || '',
    slugTouched: !!brand,
    tagline: brand?.tagline || '',
    bio: brand?.bio || '',
    logo: brand?.logo_url ? [brand.logo_url] : [],
    banner: brand?.banner_url ? [brand.banner_url] : [],
    email: brand?.email || '',
    phone: brand?.phone || '',
    whatsapp: brand?.whatsapp || '',
    instagram: brand?.instagram || '',
    website: brand?.website || '',
    location: brand?.location || 'Lagos',
    state: brand?.state || 'Lagos',
    country: brand?.country || 'Nigeria',
    aesthetic: brand?.aesthetic || '',
    categories: brand?.categories || [],
    founded_year: String(brand?.founded_year || new Date().getFullYear()),
    tier: (brand?.tier || 'upcoming') as Tier,
    verified: brand?.verified ?? false,
    featured: brand?.featured ?? false,
    suspended: brand?.suspended ?? false,
  });
  const [f, setF] = useState(init);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // reset whenever the drawer opens for a different brand
  const key = `${open}-${brand?.id || 'new'}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setF(init());
    setErrors({});
  }

  const set = <K extends keyof ReturnType<typeof init>>(k: K, v: ReturnType<typeof init>[K]) =>
    setF((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = 'Brand name is required.';
    if (!f.slug.trim()) e.slug = 'A web address is required.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'That email does not look right.';
    const yr = Number(f.founded_year);
    if (f.founded_year && (!Number.isInteger(yr) || yr < 1900 || yr > new Date().getFullYear() + 1)) e.founded_year = 'Enter a valid year.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        name: f.name.trim(),
        slug: f.slug.trim(),
        tagline: f.tagline.trim(),
        bio: f.bio.trim(),
        logo_url: f.logo[0] || null,
        banner_url: f.banner[0] || null,
        location: f.location.trim() || 'Lagos',
        state: f.state,
        country: f.country.trim() || 'Nigeria',
        email: f.email.trim(),
        phone: f.phone.trim(),
        whatsapp: f.whatsapp.trim() || f.phone.trim(),
        instagram: normaliseInstagram(f.instagram),
        website: normaliseWebsite(f.website) || null,
        aesthetic: f.aesthetic.trim(),
        categories: f.categories,
        founded_year: Number(f.founded_year) || new Date().getFullYear(),
      };
      if (mode === 'admin') {
        payload.tier = f.tier;
        payload.verified = f.verified;
        payload.featured = f.featured;
        payload.suspended = f.suspended;
      }

      let res;
      if (isNew) {
        res = await supabase
          .from('brands')
          .insert({ id, vendor_id: mode === 'vendor' ? ownerId ?? null : null, ...payload })
          .select()
          .single();
      } else {
        res = await supabase.from('brands').update(payload).eq('id', brand!.id).select().maybeSingle();
      }
      if (res.error) throw res.error;
      if (!res.data) throw new Error('Nothing was saved. You may not have permission to edit this brand.');
      toast.success(isNew ? 'Brand created' : 'Brand saved');
      onSaved(res.data as BrandRow);
    } catch (e: any) {
      toast.error(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      wide
      title={isNew ? 'New brand' : `Edit ${brand!.name}`}
      subtitle={
        isNew && mode === 'admin'
          ? 'You can create a brand before its owner signs up, then assign them later.'
          : undefined
      }
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="gold" onClick={save} loading={saving}>{isNew ? 'Create brand' : 'Save changes'}</Button>
        </>
      }
    >
      <div className="space-y-8">
        <section className="space-y-4">
          <h3 className="eyebrow-label">Identity</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Brand name" required error={errors.name}>
              <Input
                value={f.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setF((p) => ({ ...p, name, slug: p.slugTouched ? p.slug : slugify(name) }));
                }}
                placeholder="e.g. Severe Nature"
              />
            </Field>
            <Field label="Web address (slug)" required error={errors.slug} hint="Used in links. Lowercase letters, numbers, dashes.">
              <Input
                value={f.slug}
                onChange={(e) => setF((p) => ({ ...p, slug: slugify(e.target.value), slugTouched: true }))}
              />
            </Field>
          </div>
          <Field label="Tagline" hint="One short line under the brand name.">
            <Input value={f.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={120} />
          </Field>
          <Field label="About the brand">
            <Textarea value={f.bio} onChange={(e) => set('bio', e.target.value)} rows={4} />
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Photos</h3>
          <Field label="Logo" hint="Square works best.">
            <ImageUploader brandId={id} kind="logo" value={f.logo} onChange={(v) => set('logo', v)} />
          </Field>
          <Field label="Banner" hint="Wide image shown at the top of the brand page.">
            <ImageUploader brandId={id} kind="banner" value={f.banner} onChange={(v) => set('banner', v)} shape="wide" />
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Contact</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Email" error={errors.email}>
              <Input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field label="Phone">
              <Input type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+234…" />
            </Field>
            <Field label="WhatsApp" hint="Leave empty to use the phone number.">
              <Input type="tel" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
            </Field>
            <Field label="Instagram" hint="Handle or link.">
              <Input value={f.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@brandname" />
            </Field>
          </div>
          <Field label="Website">
            <Input value={f.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" />
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Location & style</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="City / area">
              <Input value={f.location} onChange={(e) => set('location', e.target.value)} />
            </Field>
            <Field label="State">
              <Select value={f.state} onChange={(e) => set('state', e.target.value)}>
                {Array.from(new Set([...NIGERIAN_STATES, f.state])).map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Founded" error={errors.founded_year}>
              <Input inputMode="numeric" value={f.founded_year} onChange={(e) => set('founded_year', e.target.value)} />
            </Field>
          </div>
          <Field label="Aesthetic" hint="e.g. Nigerian streetwear & contemporary basics">
            <Input value={f.aesthetic} onChange={(e) => set('aesthetic', e.target.value)} />
          </Field>
          <Field label="What they sell">
            <ChipPicker options={CATEGORIES} value={f.categories} onChange={(v) => set('categories', v)} />
          </Field>
        </section>

        {mode === 'admin' && (
          <section className="space-y-3">
            <h3 className="eyebrow-label">Status (admin only)</h3>
            <Field label="Tier">
              <Select value={f.tier} onChange={(e) => set('tier', e.target.value as Tier)}>
                {TIER_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </Field>
            <ToggleRow label="Verified" hint="Shows the gold verified badge." checked={f.verified} onChange={(v) => set('verified', v)} />
            <ToggleRow label="Featured" hint="Highlighted on the home page." checked={f.featured} onChange={(v) => set('featured', v)} />
            <ToggleRow label="Suspended" hint="Hides the brand and its products from the public shop." checked={f.suspended} onChange={(v) => set('suspended', v)} />
          </section>
        )}
      </div>
    </Sheet>
  );
};

export default BrandForm;
