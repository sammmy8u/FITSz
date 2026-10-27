import { supabase } from '../lib/supabase';
import { BrandRow, MessageRow, OrderRow, OrderStatus, ProductRow, ProfileRow, Role } from '../shared/db';

/**
 * Every admin read/write lives here. Each function throws on failure
 * (the UI turns that into a visible message - nothing fails silently).
 * The database (RLS + triggers from fitsz-supabase-hardening.sql) is the real gatekeeper.
 */
function ok<T>(res: { data: T | null; error: any }): T {
  if (res.error) throw res.error;
  return res.data as T;
}

/* ---------- Overview ---------- */
const count = async (table: string, apply?: (q: any) => any) => {
  let q: any = supabase.from(table).select('id', { count: 'exact', head: true });
  if (apply) q = apply(q);
  const { count: c, error } = await q;
  if (error) throw error;
  return c ?? 0;
};

export async function loadOverview() {
  const [brands, unverified, unclaimed, suspended, products, orders, newOrders, users, owners] = await Promise.all([
    count('brands'),
    count('brands', (q) => q.eq('verified', false)),
    count('brands', (q) => q.is('vendor_id', null)),
    count('brands', (q) => q.eq('suspended', true)),
    count('products'),
    count('orders_inquiries'),
    count('orders_inquiries', (q) => q.in('status', ['pending', 'inquiry'])),
    count('profiles'),
    count('profiles', (q) => q.eq('role', 'vendor')),
  ]);
  const [pendingBrands, recentOrders] = await Promise.all([
    supabase.from('brands').select('*').eq('verified', false).order('created_at', { ascending: false }).limit(6),
    supabase.from('orders_inquiries').select('*').order('created_at', { ascending: false }).limit(6),
  ]);
  return {
    brands, unverified, unclaimed, suspended, products, orders, newOrders, users, owners,
    pendingBrands: ok(pendingBrands) as BrandRow[],
    recentOrders: ok(recentOrders) as OrderRow[],
  };
}

/* ---------- Brands ---------- */
export async function listBrands(): Promise<BrandRow[]> {
  return ok(
    await supabase.from('brands').select('*, products(count)').order('created_at', { ascending: false }).limit(500),
  ) as BrandRow[];
}

export async function insertBrand(row: Partial<BrandRow> & { id: string }): Promise<BrandRow> {
  return ok(await supabase.from('brands').insert(row).select().single()) as BrandRow;
}

export async function updateBrand(id: string, patch: Partial<BrandRow>): Promise<BrandRow> {
  const res = await supabase.from('brands').update(patch).eq('id', id).select().maybeSingle();
  const row = ok(res);
  if (!row) throw new Error('Nothing was updated. The brand may have been removed, or you may not have permission.');
  return row as BrandRow;
}

export async function deleteBrand(id: string): Promise<void> {
  const res = await supabase.from('brands').delete().eq('id', id).select('id');
  const rows = ok(res) as { id: string }[];
  if (!rows || rows.length === 0) throw new Error('The brand was not deleted. You may not have permission.');
}

export async function assignOwner(brandId: string, userId: string | null): Promise<void> {
  await updateBrand(brandId, { vendor_id: userId });
}

/* ---------- Products ---------- */
export async function listProducts(): Promise<ProductRow[]> {
  return ok(
    await supabase.from('products').select('*').order('created_at', { ascending: false }).limit(1000),
  ) as ProductRow[];
}

export async function insertProduct(row: Partial<ProductRow>): Promise<ProductRow> {
  return ok(await supabase.from('products').insert(row).select().single()) as ProductRow;
}

export async function updateProduct(id: string, patch: Partial<ProductRow>): Promise<ProductRow> {
  const row = ok(await supabase.from('products').update(patch).eq('id', id).select().maybeSingle());
  if (!row) throw new Error('Nothing was updated. The product may have been removed, or you may not have permission.');
  return row as ProductRow;
}

export async function deleteProduct(id: string): Promise<void> {
  const rows = ok(await supabase.from('products').delete().eq('id', id).select('id')) as { id: string }[];
  if (!rows || rows.length === 0) throw new Error('The product was not deleted. You may not have permission.');
}

/* ---------- Orders & messages ---------- */
export async function listOrders(): Promise<OrderRow[]> {
  return ok(
    await supabase.from('orders_inquiries').select('*').order('created_at', { ascending: false }).limit(500),
  ) as OrderRow[];
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const row = ok(await supabase.from('orders_inquiries').update({ status }).eq('id', id).select('id').maybeSingle());
  if (!row) throw new Error('The status was not changed. You may not have permission.');
}

export async function listMessages(orderId: string): Promise<MessageRow[]> {
  return ok(
    await supabase.from('order_messages').select('*').eq('order_id', orderId).order('created_at', { ascending: true }),
  ) as MessageRow[];
}

export async function postMessage(orderId: string, content: string, me: ProfileRow): Promise<void> {
  ok(
    await supabase.from('order_messages').insert({
      order_id: orderId,
      sender_id: me.id,
      sender_name: me.full_name || 'FITSz Admin',
      sender_role: 'admin',
      content: content.trim(),
    }),
  );
}

/* ---------- Users ---------- */
export async function listProfiles(): Promise<ProfileRow[]> {
  return ok(
    await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(1000),
  ) as ProfileRow[];
}

export async function setRole(userId: string, role: Role): Promise<void> {
  const row = ok(await supabase.from('profiles').update({ role }).eq('id', userId).select('id').maybeSingle());
  if (!row) throw new Error('The role was not changed. You may not have permission.');
}
