import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Sparkles, Pencil, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, ProductCategory, StockStatus } from '../types';
import { ImageUploader } from '../components/ImageUploader';
import {
  Chip,
  EmptyState,
  Field,
  ModalShell,
  PRODUCT_CATEGORIES,
  SIZE_OPTIONS,
  Section,
  StatusBadge,
  Toggle,
  formatNaira,
  inputCls,
  selectCls,
  slugify,
} from './ui';

interface ProductsTabProps {
  /** set by "Add a product" on a brand row */
  startWithBrandId?: string | null;
  onStartHandled?: () => void;
}

export const ProductsTab: React.FC<ProductsTabProps> = ({ startWithBrandId, onStartHandled }) => {
  const { products, brands, toggleProductFeatured, deleteProduct, setSelectedProduct } = useStore();
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [editing, setEditing] = useState<Product | { brandId: string } | 'new' | null>(null);

  useEffect(() => {
    if (startWithBrandId) {
      setEditing({ brandId: startWithBrandId });
      onStartHandled?.();
    }
  }, [startWithBrandId]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (brandFilter !== 'all' && p.brandId !== brandFilter) return false;
      if (!q) return true;
      return [p.title, p.brandName, p.category, ...(p.tags || [])].some((x) => (x || '').toLowerCase().includes(q));
    });
  }, [products, query, brandFilter]);

  const safely = (fn: () => Promise<void>) => () => {
    fn().catch(() => {
      /* the store already showed the error */
    });
  };

  const noBrands = brands.length === 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="flex items-center glass-pill px-4 py-2 border-[#D4AF37]/30 text-xs w-full sm:w-72">
            <Search className="w-4 h-4 text-[#D4AF37] mr-2 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none"
            />
          </div>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="glass-pill px-4 py-2 text-xs text-[#F4EBDD] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#1A0A0F]">All brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#1A0A0F]">
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setEditing('new')}
          disabled={noBrands}
          className="btn-gold px-5 text-xs uppercase tracking-wider gap-1.5 min-h-[40px] disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> New product
        </button>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={products.length === 0 ? 'No products yet' : 'No products match'}
          text={
            noBrands
              ? 'Create a brand first, then you can add its products here.'
              : products.length === 0
              ? 'Add pieces for any brand. Shoppers see them immediately.'
              : 'Try a different search or brand.'
          }
        />
      ) : (
        <div className="glass-card rounded-[28px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4 text-center">Stock</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <button onClick={() => setSelectedProduct(p)} className="w-12 h-12 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                          <img src={p.images[0]} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </button>
                        <div>
                          <div className="font-serif font-bold text-sm line-clamp-1">{p.title}</div>
                          <div className="text-[10px] text-[#CDBBA8]">
                            {p.sizes.join(', ')} • {p.images.length} photo{p.images.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#CDBBA8] font-semibold">{p.brandName}</td>
                    <td className="py-3 px-4">
                      <span className="glass-pill px-2.5 py-0.5 text-[10px] text-[#E8CB7A]">{p.category}</span>
                    </td>
                    <td className="py-3 px-4 font-serif font-bold text-sm">{formatNaira(p.price)}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge tone={p.stock_status === 'sold_out' ? 'bad' : p.stock_status === 'low_stock' ? 'warn' : 'good'}>
                        {p.stock_status.replace('_', ' ')}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={safely(() => toggleProductFeatured(p.id))}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-bold text-[11px] transition ${
                          p.featured
                            ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F]'
                            : 'glass-pill text-[#CDBBA8] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" /> {p.featured ? 'Featured' : 'Feature'}
                      </button>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setEditing(p)} className="p-2 rounded-full hover:bg-white/10 text-[#D4AF37]" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete "${p.title}"? Past orders for it are kept.`)) safely(() => deleteProduct(p.id))();
                          }}
                          className="p-2 rounded-full hover:bg-red-500/15 text-[#E7A3A3]"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {editing && (
        <ProductForm
          product={typeof editing === 'object' && 'id' in editing ? editing : null}
          presetBrandId={typeof editing === 'object' && 'brandId' in editing && !('id' in editing) ? editing.brandId : undefined}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------

const ProductForm: React.FC<{ product: Product | null; presetBrandId?: string; onClose: () => void }> = ({
  product,
  presetBrandId,
  onClose,
}) => {
  const { brands, addProduct, updateProduct } = useStore();
  const isNew = !product;

  const [v, setV] = useState({
    brandId: product?.brandId || presetBrandId || '',
    title: product?.title || '',
    description: product?.description || '',
    price: product ? String(product.price) : '',
    originalPrice: product?.originalPrice ? String(product.originalPrice) : '',
    category: (product?.category || 'Basic Tops') as ProductCategory,
    sizes: product?.sizes || (['S', 'M', 'L', 'XL'] as string[]),
    colors: product?.colors?.length ? product.colors : ([{ name: 'Black', hex: '#111111' }] as { name: string; hex: string }[]),
    images: product?.images || ([] as string[]),
    stock_status: (product?.stock_status || 'in_stock') as StockStatus,
    stockCount: product ? String(product.stockCount) : '10',
    tags: (product?.tags || []).join(', '),
    material: product?.material || '',
    fitGuide: product?.fitGuide || '',
    weightGsm: product?.weightGsm || '',
    featured: product?.featured ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof v>(key: K, value: (typeof v)[K]) => setV((prev) => ({ ...prev, [key]: value }));
  const brand = brands.find((b) => b.id === v.brandId);

  const save = async () => {
    if (!brand) return setErr('Choose which brand this piece belongs to.');
    if (!v.title.trim()) return setErr('Give the product a name.');
    const price = Number(v.price);
    if (!price || price < 0) return setErr('Enter the price in Naira.');
    if (v.images.length === 0) return setErr('Add at least one photo.');
    if (v.sizes.length === 0) return setErr('Pick at least one size.');

    setSaving(true);
    setErr(null);
    try {
      const body = {
        brandId: brand.id,
        brandName: brand.name,
        title: v.title.trim(),
        description: v.description.trim(),
        price,
        originalPrice: v.originalPrice ? Number(v.originalPrice) : (null as any), // null clears an old price
        category: v.category,
        sizes: v.sizes,
        colors: v.colors.filter((c) => c.name.trim()),
        images: v.images,
        stock_status: v.stock_status,
        stockCount: Number(v.stockCount) || 0,
        tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean),
        material: v.material.trim(),
        fitGuide: v.fitGuide.trim(),
        weightGsm: v.weightGsm.trim() || (null as any),
        featured: v.featured,
      };
      if (isNew) {
        await addProduct({ ...body, slug: `${slugify(v.title)}-${Math.random().toString(36).slice(2, 6)}` });
      } else {
        await updateProduct(product!.id, body);
      }
      onClose();
    } catch (e: any) {
      setErr(e?.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={isNew ? 'New product' : `Edit ${product!.title}`}
      subtitle={brand ? `For ${brand.name}` : 'Choose a brand to begin'}
      onClose={onClose}
      footer={
        <>
          {err && <span className="mr-auto text-xs text-[#E7A3A3] max-w-md">{err}</span>}
          <button onClick={onClose} className="btn-glass px-5 text-xs uppercase tracking-wider">
            Cancel
          </button>
          <button onClick={save} disabled={saving} className="btn-gold px-7 text-xs uppercase tracking-wider disabled:opacity-60">
            {saving ? 'Saving...' : isNew ? 'Publish product' : 'Save changes'}
          </button>
        </>
      }
    >
      <Section title="Basics">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Brand" required className="sm:col-span-2">
            <select className={selectCls} value={v.brandId} onChange={(e) => set('brandId', e.target.value)} disabled={!isNew}>
              <option value="" className="bg-[#1A0A0F]">Choose a brand...</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#1A0A0F]">
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Product name" required className="sm:col-span-2">
            <input className={inputCls} value={v.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Oversized Heavyweight Hoodie" />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea className={inputCls + ' min-h-[90px]'} value={v.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <Field label="Category">
            <select className={selectCls} value={v.category} onChange={(e) => set('category', e.target.value as ProductCategory)}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#1A0A0F]">
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tags" hint="Separate with commas: oversized, heavyweight, unisex">
            <input className={inputCls} value={v.tags} onChange={(e) => set('tags', e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Photos">
        <ImageUploader
          brandId={v.brandId || null}
          value={v.images}
          onChange={(u) => set('images', u)}
          max={6}
          label="Add photos"
        />
        <p className="text-[11px] text-[#CDBBA8]">Up to 6 photos. The first one is the cover. Phone photos are shrunk automatically.</p>
      </Section>

      <Section title="Price and stock">
        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Price (₦)" required>
            <input className={inputCls} inputMode="numeric" value={v.price} onChange={(e) => set('price', e.target.value.replace(/[^0-9.]/g, ''))} />
          </Field>
          <Field label="Old price (₦)" hint="Shows as crossed out">
            <input className={inputCls} inputMode="numeric" value={v.originalPrice} onChange={(e) => set('originalPrice', e.target.value.replace(/[^0-9.]/g, ''))} />
          </Field>
          <Field label="Availability">
            <select className={selectCls} value={v.stock_status} onChange={(e) => set('stock_status', e.target.value as StockStatus)}>
              <option value="in_stock" className="bg-[#1A0A0F]">In stock</option>
              <option value="low_stock" className="bg-[#1A0A0F]">Low stock</option>
              <option value="pre_order" className="bg-[#1A0A0F]">Pre-order</option>
              <option value="sold_out" className="bg-[#1A0A0F]">Sold out</option>
            </select>
          </Field>
          <Field label="Units">
            <input className={inputCls} inputMode="numeric" value={v.stockCount} onChange={(e) => set('stockCount', e.target.value.replace(/[^0-9]/g, ''))} />
          </Field>
        </div>
      </Section>

      <Section title="Sizes and colours">
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <Chip key={s} active={v.sizes.includes(s)} onClick={() => set('sizes', v.sizes.includes(s) ? v.sizes.filter((x) => x !== s) : [...v.sizes, s])}>
              {s}
            </Chip>
          ))}
        </div>
        <div className="space-y-2">
          {v.colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="color"
                value={c.hex}
                onChange={(e) => set('colors', v.colors.map((x, idx) => (idx === i ? { ...x, hex: e.target.value } : x)))}
                className="w-11 h-11 rounded-xl bg-transparent border border-white/15 cursor-pointer p-1"
                aria-label="Pick colour"
              />
              <input
                className={inputCls}
                value={c.name}
                placeholder="Colour name, e.g. Burgundy"
                onChange={(e) => set('colors', v.colors.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))}
              />
              <button
                type="button"
                onClick={() => set('colors', v.colors.filter((_, idx) => idx !== i))}
                className="p-2 rounded-full hover:bg-white/10 text-[#CDBBA8]"
                aria-label="Remove colour"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set('colors', [...v.colors, { name: '', hex: '#5E1226' }])}
            className="text-xs text-[#D4AF37] hover:underline"
          >
            + Add another colour
          </button>
        </div>
      </Section>

      <Section title="Details">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Material">
            <input className={inputCls} value={v.material} onChange={(e) => set('material', e.target.value)} placeholder="100% cotton" />
          </Field>
          <Field label="Fabric weight">
            <input className={inputCls} value={v.weightGsm} onChange={(e) => set('weightGsm', e.target.value)} placeholder="240 GSM" />
          </Field>
          <Field label="Fit guide">
            <input className={inputCls} value={v.fitGuide} onChange={(e) => set('fitGuide', e.target.value)} placeholder="Oversized, size down for a regular fit" />
          </Field>
        </div>
        <Toggle checked={v.featured} onChange={(x) => set('featured', x)} label="Featured" hint="Highlighted on the home page" />
      </Section>
    </ModalShell>
  );
};
