import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useAsync } from '../../shared/hooks';
import { useLocation } from '../../shared/router';
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorBanner, Input, PageHeader, Select, Spinner, Toggle, cx, useToast,
} from '../../shared/ui';
import { ProductRow, STOCK_OPTIONS, friendlyError, naira } from '../../shared/db';
import ProductForm from '../../shared/ProductForm';
import { deleteProduct, listBrands, listProducts, updateProduct } from '../data';

const Products: React.FC = () => {
  const toast = useToast();
  const { search } = useLocation();
  const initialBrand = new URLSearchParams(search).get('brand') || '';

  const { data, loading, error, reload, setData } = useAsync(async () => {
    const [products, brands] = await Promise.all([listProducts(), listBrands()]);
    return { products, brands };
  }, []);

  const [q, setQ] = useState('');
  const [brandFilter, setBrandFilter] = useState(initialBrand);
  const [stockFilter, setStockFilter] = useState('');
  const [editing, setEditing] = useState<ProductRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ProductRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const brandList = useMemo(() => (data?.brands || []).map((b) => ({ id: b.id, name: b.name })), [data]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data?.products || []).filter((p) => {
      if (brandFilter && p.brand_id !== brandFilter) return false;
      if (stockFilter && p.stock_status !== stockFilter) return false;
      if (!s) return true;
      return p.title.toLowerCase().includes(s) || p.brand_name.toLowerCase().includes(s) || p.category.toLowerCase().includes(s);
    });
  }, [data, q, brandFilter, stockFilter]);

  const toggleFeatured = async (p: ProductRow, value: boolean) => {
    const prev = data!.products;
    setData({ ...data!, products: prev.map((x) => (x.id === p.id ? { ...x, featured: value } : x)) });
    try {
      await updateProduct(p.id, { featured: value });
      toast.success(`${p.title}: featured ${value ? 'on' : 'off'}`);
    } catch (e) {
      setData({ ...data!, products: prev });
      toast.error(friendlyError(e));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteProduct(deleting.id);
      toast.success('Product deleted');
      setDeleting(null);
      reload(true);
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setDeleteBusy(false);
    }
  };

  const noBrands = !loading && (data?.brands.length ?? 0) === 0;

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Add and edit products for any brand."
        actions={
          <Button variant="gold" onClick={() => setEditing('new')} disabled={noBrands}>
            <Plus className="w-4 h-4" /> New product
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7d6d]" />
          <Input className="pl-10" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select className="max-w-[220px]" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} aria-label="Filter by brand">
          <option value="">All brands</option>
          {brandList.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select className="max-w-[180px]" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} aria-label="Filter by availability">
          <option value="">Any availability</option>
          {STOCK_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} onRetry={() => reload()} /></div>}

      <Card className="overflow-hidden">
        {loading && !data ? (
          <Spinner />
        ) : noBrands ? (
          <EmptyState title="Create a brand first" hint="Products belong to a brand. Go to Brands and create one, then come back here." />
        ) : rows.length === 0 ? (
          <EmptyState
            title={data?.products.length ? 'No products match' : 'No products yet'}
            hint={data?.products.length ? 'Try a different search or filter.' : 'Publish the first product for one of your launch brands.'}
            action={!data?.products.length && <Button variant="gold" onClick={() => setEditing('new')}><Plus className="w-4 h-4" /> New product</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.14em] text-[#8a7d6d] border-b border-white/10">
                  <th className="px-4 py-3 font-bold">Product</th>
                  <th className="px-4 py-3 font-bold">Brand</th>
                  <th className="px-4 py-3 font-bold">Price</th>
                  <th className="px-4 py-3 font-bold">Availability</th>
                  <th className="px-4 py-3 font-bold text-center">Featured</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#3B0A17] shrink-0">
                          {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold truncate max-w-[280px]">{p.title}</div>
                          <div className="text-xs text-[#8a7d6d]">{p.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#CDBBA8]">{p.brand_name}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{naira(p.price)}</div>
                      {p.original_price ? <div className="text-xs text-[#8a7d6d] line-through">{naira(p.original_price)}</div> : null}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={p.stock_status === 'in_stock' ? 'green' : p.stock_status === 'sold_out' ? 'red' : 'gold'}>
                        {STOCK_OPTIONS.find((s) => s.value === p.stock_status)?.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center"><Toggle checked={p.featured} onChange={(v) => toggleFeatured(p, v)} label={`Featured: ${p.title}`} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setEditing(p)} title="Edit"><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => setDeleting(p)} title="Delete" className="hover:text-[#E7A3A3]"><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ProductForm
        open={editing !== null}
        product={editing === 'new' || editing === null ? null : editing}
        mode="admin"
        brands={brandList}
        defaultBrandId={brandFilter || undefined}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          reload(true);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        danger
        busy={deleteBusy}
        title={`Delete “${deleting?.title}”?`}
        confirmLabel="Delete product"
        message="The product disappears from the shop. Past orders for it are kept."
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default Products;
