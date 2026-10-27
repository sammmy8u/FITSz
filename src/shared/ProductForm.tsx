import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  CATEGORIES, ColorRow, ProductRow, SIZE_PRESETS, STOCK_OPTIONS, StockStatus, friendlyError, slugify,
} from './db';
import { Button, ChipPicker, Field, ImageUploader, Input, Select, Sheet, Textarea, ToggleRow, useToast } from './ui';

/**
 * Create / edit a product. Shared by Admin (pick any brand, can feature) and the
 * Vendor Center (locked to the owner's own brand).
 */
interface Props {
  open: boolean;
  product: ProductRow | null; // null = create
  mode: 'admin' | 'vendor';
  brands: { id: string; name: string }[];
  defaultBrandId?: string;
  onClose: () => void;
  onSaved: (p: ProductRow) => void;
}

const ProductForm: React.FC<Props> = ({ open, product, mode, brands, defaultBrandId, onClose, onSaved }) => {
  const toast = useToast();
  const isNew = !product;

  const init = () => ({
    brand_id: product?.brand_id || defaultBrandId || (brands.length === 1 ? brands[0].id : ''),
    title: product?.title || '',
    slug: product?.slug || '',
    slugTouched: !!product,
    description: product?.description || '',
    category: product?.category || CATEGORIES[0],
    price: product ? String(product.price) : '',
    original_price: product?.original_price ? String(product.original_price) : '',
    stock_status: (product?.stock_status || 'in_stock') as StockStatus,
    stock_count: String(product?.stock_count ?? 10),
    sizes: product?.sizes || ['S', 'M', 'L', 'XL'],
    colors: (product?.colors?.length ? product.colors : [{ name: 'Black', hex: '#000000' }]) as ColorRow[],
    images: product?.images || [],
    material: product?.material || '',
    fit_guide: product?.fit_guide || '',
    weight_gsm: product?.weight_gsm || '',
    tags: (product?.tags || []).join(', '),
    featured: product?.featured ?? false,
  });
  const [f, setF] = useState(init);
  const [customSize, setCustomSize] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const key = `${open}-${product?.id || 'new'}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setF(init());
    setErrors({});
    setCustomSize('');
  }

  const set = <K extends keyof ReturnType<typeof init>>(k: K, v: ReturnType<typeof init>[K]) =>
    setF((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.brand_id) e.brand_id = 'Choose which brand this product belongs to.';
    if (!f.title.trim()) e.title = 'Product name is required.';
    const price = Number(f.price);
    if (!f.price || !Number.isFinite(price) || price <= 0) e.price = 'Enter a price in naira (more than 0).';
    if (f.original_price && (!Number.isFinite(Number(f.original_price)) || Number(f.original_price) <= 0)) e.original_price = 'Enter a valid price.';
    const stock = Number(f.stock_count);
    if (!Number.isInteger(stock) || stock < 0) e.stock_count = 'Enter a whole number (0 or more).';
    if (f.sizes.length === 0) e.sizes = 'Pick at least one size.';
    if (f.colors.filter((c) => c.name.trim()).length === 0) e.colors = 'Add at least one colour with a name.';
    if (f.images.length === 0) e.images = 'Add at least one photo.';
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
      const brandName = brands.find((b) => b.id === f.brand_id)?.name || '';
      const payload: Record<string, any> = {
        title: f.title.trim(),
        slug: f.slug.trim() || slugify(f.title),
        description: f.description.trim(),
        category: f.category,
        price: Number(f.price),
        original_price: f.original_price ? Number(f.original_price) : null,
        stock_status: f.stock_status,
        stock_count: Number(f.stock_count),
        sizes: f.sizes,
        colors: f.colors.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), hex: c.hex })),
        images: f.images,
        material: f.material.trim(),
        fit_guide: f.fit_guide.trim(),
        weight_gsm: f.weight_gsm.trim() || null,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      if (mode === 'admin') payload.featured = f.featured;

      let res;
      if (isNew) {
        res = await supabase.from('products').insert({ brand_id: f.brand_id, brand_name: brandName, ...payload }).select().single();
      } else {
        res = await supabase.from('products').update(payload).eq('id', product!.id).select().maybeSingle();
      }
      if (res.error) throw res.error;
      if (!res.data) throw new Error('Nothing was saved. You may not have permission to edit this product.');
      toast.success(isNew ? 'Product published' : 'Product saved');
      onSaved(res.data as ProductRow);
    } catch (e: any) {
      toast.error(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const addCustomSize = () => {
    const s = customSize.trim();
    if (s && !f.sizes.includes(s)) set('sizes', [...f.sizes, s]);
    setCustomSize('');
  };

  return (
    <Sheet
      open={open}
      wide
      title={isNew ? 'New product' : 'Edit product'}
      subtitle={product?.brand_name}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="gold" onClick={save} loading={saving}>{isNew ? 'Publish product' : 'Save changes'}</Button>
        </>
      }
    >
      <div className="space-y-8">
        <section className="space-y-4">
          <h3 className="eyebrow-label">Basics</h3>
          <Field label="Brand" required error={errors.brand_id}>
            <Select value={f.brand_id} onChange={(e) => set('brand_id', e.target.value)} disabled={!isNew || brands.length === 1}>
              <option value="">Choose a brand…</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
          <Field label="Product name" required error={errors.title}>
            <Input
              value={f.title}
              onChange={(e) => {
                const title = e.target.value;
                setF((p) => ({ ...p, title, slug: p.slugTouched ? p.slug : slugify(title) }));
              }}
              placeholder="e.g. Oversized Heavyweight Hoodie"
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Category" required>
              <Select value={f.category} onChange={(e) => set('category', e.target.value)}>
                {Array.from(new Set([...CATEGORIES, f.category])).map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Web address (slug)">
              <Input value={f.slug} onChange={(e) => setF((p) => ({ ...p, slug: slugify(e.target.value), slugTouched: true }))} />
            </Field>
          </div>
          <Field label="Description">
            <Textarea rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Photos</h3>
          <Field label="Product photos" required error={errors.images} hint="The first photo is the cover. Up to 6. Big photos are shrunk automatically.">
            {f.brand_id ? (
              <ImageUploader brandId={f.brand_id} kind="product" value={f.images} onChange={(v) => set('images', v)} max={6} coverHint />
            ) : (
              <div className="rounded-xl border border-dashed border-white/20 px-4 py-6 text-sm text-[#8a7d6d]">Choose a brand first, then upload photos.</div>
            )}
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Price & stock</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Price (₦)" required error={errors.price}>
              <Input inputMode="decimal" value={f.price} onChange={(e) => set('price', e.target.value.replace(/[^\d.]/g, ''))} placeholder="25000" />
            </Field>
            <Field label="Old price (₦)" error={errors.original_price} hint="Optional. Shows as a strike-through for sales.">
              <Input inputMode="decimal" value={f.original_price} onChange={(e) => set('original_price', e.target.value.replace(/[^\d.]/g, ''))} />
            </Field>
            <Field label="Availability">
              <Select value={f.stock_status} onChange={(e) => set('stock_status', e.target.value as StockStatus)}>
                {STOCK_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </Field>
            <Field label="Units available" error={errors.stock_count}>
              <Input inputMode="numeric" value={f.stock_count} onChange={(e) => set('stock_count', e.target.value.replace(/\D/g, ''))} />
            </Field>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Sizes & colours</h3>
          <Field label="Sizes" required error={errors.sizes}>
            <div className="space-y-3">
              <ChipPicker options={SIZE_PRESETS} value={f.sizes} onChange={(v) => set('sizes', v)} />
              <div className="flex gap-2 max-w-xs">
                <Input value={customSize} onChange={(e) => setCustomSize(e.target.value)} placeholder="Custom size, e.g. 42" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); } }} />
                <Button type="button" onClick={addCustomSize}>Add</Button>
              </div>
            </div>
          </Field>
          <Field label="Colours" required error={errors.colors}>
            <div className="space-y-2">
              {f.colors.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.hex}
                    onChange={(e) => set('colors', f.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))}
                    className="h-11 w-12 rounded-lg border border-white/15 bg-transparent p-1 cursor-pointer"
                    aria-label="Pick colour"
                  />
                  <Input
                    value={c.name}
                    onChange={(e) => set('colors', f.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                    placeholder="Colour name, e.g. Burgundy"
                  />
                  <Button type="button" variant="ghost" size="sm" onClick={() => set('colors', f.colors.filter((_, j) => j !== i))} aria-label="Remove colour">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" size="sm" onClick={() => set('colors', [...f.colors, { name: '', hex: '#7A1A33' }])}>
                <Plus className="w-3.5 h-3.5" /> Add colour
              </Button>
            </div>
          </Field>
        </section>

        <section className="space-y-4">
          <h3 className="eyebrow-label">Details</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Material"><Input value={f.material} onChange={(e) => set('material', e.target.value)} placeholder="100% heavyweight cotton" /></Field>
            <Field label="Weight (GSM)"><Input value={f.weight_gsm} onChange={(e) => set('weight_gsm', e.target.value)} placeholder="320" /></Field>
          </div>
          <Field label="Fit guide"><Textarea rows={2} value={f.fit_guide} onChange={(e) => set('fit_guide', e.target.value)} placeholder="Oversized. Size down for a regular fit." /></Field>
          <Field label="Tags" hint="Comma separated, e.g. streetwear, oversized, lagos"><Input value={f.tags} onChange={(e) => set('tags', e.target.value)} /></Field>
          {mode === 'admin' && (
            <ToggleRow label="Featured product" hint="Highlighted on the home page." checked={f.featured} onChange={(v) => set('featured', v)} />
          )}
        </section>
      </div>
    </Sheet>
  );
};

export default ProductForm;
