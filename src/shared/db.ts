/**
 * Raw database row shapes + shared constants used by the Admin and Vendor areas.
 * (The public shop keeps using the camelCase types in ../types.ts.)
 */

export type Role = 'buyer' | 'vendor' | 'admin';
export type Tier = 'established' | 'upcoming' | 'atelier';
export type StockStatus = 'in_stock' | 'low_stock' | 'pre_order' | 'sold_out';
export type OrderStatus =
  | 'inquiry' | 'pending' | 'confirmed' | 'in_production' | 'shipped' | 'delivered' | 'cancelled';

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  phone: string | null;
  avatar_url: string | null;
  location: string | null;
  brand_id: string | null;
  created_at: string;
}

export interface BrandRow {
  id: string;
  vendor_id: string | null;
  name: string;
  slug: string;
  tagline: string | null;
  bio: string | null;
  logo_url: string | null;
  banner_url: string | null;
  location: string | null;
  state: string | null;
  country: string | null;
  email: string;
  phone: string;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  verified: boolean;
  featured: boolean;
  suspended: boolean;
  tier: Tier;
  rating: number | null;
  total_sales: number | null;
  founded_year: number | null;
  aesthetic: string | null;
  categories: string[] | null;
  created_at: string;
  updated_at: string;
  products?: { count: number }[];
}

export interface ColorRow { name: string; hex: string }

export interface ProductRow {
  id: string;
  brand_id: string;
  brand_name: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  original_price: number | null;
  category: string;
  sizes: string[];
  colors: ColorRow[];
  images: string[];
  stock_status: StockStatus;
  stock_count: number;
  featured: boolean;
  tags: string[] | null;
  material: string | null;
  fit_guide: string | null;
  weight_gsm: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  reference_code: string;
  type: 'order' | 'inquiry';
  buyer_id: string | null;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  vendor_id: string | null;
  brand_id: string;
  brand_name: string;
  product_id: string | null;
  product_title: string;
  product_image: string;
  product_price: number;
  selected_size: string;
  selected_color: string;
  quantity: number;
  total_amount: number;
  delivery_state: string;
  delivery_address: string;
  payment_method: string | null;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: string;
  order_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: Role;
  content: string;
  created_at: string;
}

export const CATEGORIES = [
  'Polo Shirts', 'Henleys', 'Basic Tops', 'Tank Tops', 'Joggers', 'Sweatpants',
  'Hoodies', 'Belts', 'Caps', 'Jackets & Outerwear', 'Native & Adire Fusion', 'Footwear & Slides',
];

export const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'];

export const STOCK_OPTIONS: { value: StockStatus; label: string }[] = [
  { value: 'in_stock', label: 'In stock' },
  { value: 'low_stock', label: 'Low stock' },
  { value: 'pre_order', label: 'Pre-order' },
  { value: 'sold_out', label: 'Sold out' },
];

export const TIER_OPTIONS: { value: Tier; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'established', label: 'Established' },
  { value: 'atelier', label: 'Atelier' },
];

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'inquiry', label: 'Inquiry' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_production', label: 'In production' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River',
  'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export const naira = (n: number | null | undefined) =>
  '₦' + new Intl.NumberFormat('en-NG').format(Number(n || 0));

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

export const timeAgo = (iso: string) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return shortDate(iso);
};

/** Turn a Supabase/Postgres error into something a human can act on. */
export function friendlyError(e: any): string {
  const code = e?.code as string | undefined;
  const msg = (e?.message as string | undefined) || 'Something went wrong.';
  if (code === '23505') {
    if (/slug/i.test(msg)) return 'That web address (slug) is already taken. Change the slug and try again.';
    if (/uniq_brand_per_vendor/i.test(msg)) return 'That person already owns a brand.';
    return 'That already exists.';
  }
  if (code === '42501' || /row-level security|permission denied/i.test(msg))
    return "You don't have permission to do that. Make sure you are signed in as the right account.";
  if (code === '23503') return 'This item is linked to other records and cannot be changed that way.';
  if (code === '23502') return 'A required field is missing.';
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'Network problem. Check your connection and try again.';
  return msg;
}
