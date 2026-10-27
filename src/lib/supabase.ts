import { createClient } from '@supabase/supabase-js';
import {
  Brand,
  OrderMessage,
  OrderOrInquiry,
  Product,
  UserProfile,
  UserRole,
} from '../types';

const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  rawUrl &&
  rawAnonKey &&
  rawUrl.trim() !== '' &&
  !rawUrl.includes('your-project') &&
  !rawUrl.includes('placeholder')
);

// Fallback dummy credentials to prevent createClient constructor throw when unconfigured in preview
const supabaseUrl = isSupabaseConfigured
  ? rawUrl.trim()
  : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured
  ? rawAnonKey.trim()
  : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// Database <-> Frontend Model Mappers

export function mapProfileFromDB(data: any): UserProfile {
  return {
    id: data.id,
    email: data.email || '',
    fullName: data.full_name || '',
    role: (data.role as UserRole) || 'buyer',
    phone: data.phone || undefined,
    avatarUrl: data.avatar_url || undefined,
    location: data.location || undefined,
    brandId: data.brand_id || undefined,
    created_at: data.created_at || new Date().toISOString(),
  };
}

export function mapBrandFromDB(data: any): Brand {
  return {
    id: data.id,
    vendorId: data.vendor_id ?? null,
    name: data.name,
    slug: data.slug,
    tagline: data.tagline || '',
    bio: data.bio || '',
    logoUrl: data.logo_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    bannerUrl: data.banner_url || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop&q=80',
    location: data.location || 'Lagos',
    state: data.state || 'Lagos State',
    country: data.country || 'Nigeria',
    email: data.email || '',
    phone: data.phone || '',
    whatsapp: data.whatsapp || data.phone || '',
    instagram: data.instagram || '',
    website: data.website || undefined,
    verified: Boolean(data.verified),
    featured: Boolean(data.featured),
    suspended: Boolean(data.suspended),
    tier: data.tier || 'upcoming',
    rating: typeof data.rating === 'number' ? data.rating : 5.0,
    totalSales: data.total_sales ?? 0,
    foundedYear: data.founded_year ?? 2024,
    aesthetic: data.aesthetic || 'Nigerian Streetwear & Contemporary Basics',
    categories: Array.isArray(data.categories) ? data.categories : [],
  };
}

export function mapBrandToDB(brand: Partial<Brand>): any {
  const payload: any = {};
  if (brand.id !== undefined) payload.id = brand.id;
  if (brand.vendorId !== undefined) payload.vendor_id = brand.vendorId;
  if (brand.name !== undefined) payload.name = brand.name;
  if (brand.slug !== undefined) payload.slug = brand.slug;
  if (brand.tagline !== undefined) payload.tagline = brand.tagline;
  if (brand.bio !== undefined) payload.bio = brand.bio;
  if (brand.logoUrl !== undefined) payload.logo_url = brand.logoUrl;
  if (brand.bannerUrl !== undefined) payload.banner_url = brand.bannerUrl;
  if (brand.location !== undefined) payload.location = brand.location;
  if (brand.state !== undefined) payload.state = brand.state;
  if (brand.country !== undefined) payload.country = brand.country;
  if (brand.email !== undefined) payload.email = brand.email;
  if (brand.phone !== undefined) payload.phone = brand.phone;
  if (brand.whatsapp !== undefined) payload.whatsapp = brand.whatsapp;
  if (brand.instagram !== undefined) payload.instagram = brand.instagram;
  if (brand.website !== undefined) payload.website = brand.website;
  if (brand.verified !== undefined) payload.verified = brand.verified;
  if (brand.featured !== undefined) payload.featured = brand.featured;
  if (brand.suspended !== undefined) payload.suspended = brand.suspended;
  if (brand.tier !== undefined) payload.tier = brand.tier;
  if (brand.rating !== undefined) payload.rating = brand.rating;
  if (brand.totalSales !== undefined) payload.total_sales = brand.totalSales;
  if (brand.foundedYear !== undefined) payload.founded_year = brand.foundedYear;
  if (brand.aesthetic !== undefined) payload.aesthetic = brand.aesthetic;
  if (brand.categories !== undefined) payload.categories = brand.categories;
  return payload;
}

export function mapProductFromDB(data: any): Product {
  return {
    id: data.id,
    brandId: data.brand_id,
    brandName: data.brand_name || '',
    title: data.title,
    slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: data.description || '',
    price: Number(data.price),
    originalPrice: data.original_price ? Number(data.original_price) : undefined,
    category: data.category,
    sizes: Array.isArray(data.sizes) ? data.sizes : ['S', 'M', 'L', 'XL'],
    colors: Array.isArray(data.colors) ? data.colors : [],
    images: Array.isArray(data.images) && data.images.length > 0 ? data.images : [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80'
    ],
    stock_status: data.stock_status || 'in_stock',
    stockCount: data.stock_count ?? 10,
    featured: Boolean(data.featured),
    tags: Array.isArray(data.tags) ? data.tags : [],
    material: data.material || '',
    fitGuide: data.fit_guide || '',
    weightGsm: data.weight_gsm || undefined,
    created_at: data.created_at || new Date().toISOString(),
  };
}

export function mapProductToDB(product: Partial<Product>): any {
  const payload: any = {};
  if (product.id !== undefined) payload.id = product.id;
  if (product.brandId !== undefined) payload.brand_id = product.brandId;
  if (product.brandName !== undefined) payload.brand_name = product.brandName;
  if (product.title !== undefined) payload.title = product.title;
  if (product.slug !== undefined) payload.slug = product.slug;
  if (product.description !== undefined) payload.description = product.description;
  if (product.price !== undefined) payload.price = product.price;
  if (product.originalPrice !== undefined) payload.original_price = product.originalPrice;
  if (product.category !== undefined) payload.category = product.category;
  if (product.sizes !== undefined) payload.sizes = product.sizes;
  if (product.colors !== undefined) payload.colors = product.colors;
  if (product.images !== undefined) payload.images = product.images;
  if (product.stock_status !== undefined) payload.stock_status = product.stock_status;
  if (product.stockCount !== undefined) payload.stock_count = product.stockCount;
  if (product.featured !== undefined) payload.featured = product.featured;
  if (product.tags !== undefined) payload.tags = product.tags;
  if (product.material !== undefined) payload.material = product.material;
  if (product.fitGuide !== undefined) payload.fit_guide = product.fitGuide;
  if (product.weightGsm !== undefined) payload.weight_gsm = product.weightGsm;
  return payload;
}

export function mapOrderFromDB(data: any, messages: OrderMessage[] = []): OrderOrInquiry {
  return {
    id: data.id,
    referenceCode: data.reference_code,
    type: data.type || 'order',
    buyerId: data.buyer_id,
    buyerName: data.buyer_name,
    buyerEmail: data.buyer_email,
    buyerPhone: data.buyer_phone,
    vendorId: data.vendor_id ?? null,
    brandId: data.brand_id,
    brandName: data.brand_name,
    productId: data.product_id ?? '',
    productTitle: data.product_title,
    productImage: data.product_image,
    productPrice: Number(data.product_price),
    selectedSize: data.selected_size,
    selectedColor: data.selected_color,
    quantity: Number(data.quantity || 1),
    totalAmount: Number(data.total_amount),
    deliveryState: data.delivery_state,
    deliveryAddress: data.delivery_address,
    paymentMethod: data.payment_method || 'bank_transfer',
    status: data.status || 'pending',
    notes: data.notes || undefined,
    messages: messages,
    created_at: data.created_at || new Date().toISOString(),
    updated_at: data.updated_at || new Date().toISOString(),
  };
}

export function mapOrderToDB(order: Partial<OrderOrInquiry>): any {
  const payload: any = {};
  if (order.id !== undefined) payload.id = order.id;
  if (order.referenceCode !== undefined) payload.reference_code = order.referenceCode;
  if (order.type !== undefined) payload.type = order.type;
  if (order.buyerId && isUuid(order.buyerId)) payload.buyer_id = order.buyerId;
  if (order.buyerName !== undefined) payload.buyer_name = order.buyerName;
  if (order.buyerEmail !== undefined) payload.buyer_email = order.buyerEmail;
  if (order.buyerPhone !== undefined) payload.buyer_phone = order.buyerPhone;
  if (order.vendorId && isUuid(order.vendorId)) payload.vendor_id = order.vendorId;
  if (order.brandId !== undefined) payload.brand_id = order.brandId;
  if (order.brandName !== undefined) payload.brand_name = order.brandName;
  if (order.productId !== undefined) payload.product_id = order.productId;
  if (order.productTitle !== undefined) payload.product_title = order.productTitle;
  if (order.productImage !== undefined) payload.product_image = order.productImage;
  if (order.productPrice !== undefined) payload.product_price = order.productPrice;
  if (order.selectedSize !== undefined) payload.selected_size = order.selectedSize;
  if (order.selectedColor !== undefined) payload.selected_color = order.selectedColor;
  if (order.quantity !== undefined) payload.quantity = order.quantity;
  if (order.totalAmount !== undefined) payload.total_amount = order.totalAmount;
  if (order.deliveryState !== undefined) payload.delivery_state = order.deliveryState;
  if (order.deliveryAddress !== undefined) payload.delivery_address = order.deliveryAddress;
  if (order.paymentMethod !== undefined) payload.payment_method = order.paymentMethod;
  if (order.status !== undefined) payload.status = order.status;
  if (order.notes !== undefined) payload.notes = order.notes;
  return payload;
}

export function mapMessageFromDB(data: any): OrderMessage {
  return {
    id: data.id,
    orderId: data.order_id,
    senderId: data.sender_id,
    senderName: data.sender_name,
    senderRole: data.sender_role as UserRole,
    content: data.content,
    timestamp: data.created_at || new Date().toISOString(),
    attachments: data.attachments || undefined,
  };
}

export function mapMessageToDB(msg: Partial<OrderMessage>): any {
  const payload: any = {};
  if (msg.id !== undefined) payload.id = msg.id;
  if (msg.orderId !== undefined) payload.order_id = msg.orderId;
  if (msg.senderId !== undefined) payload.sender_id = msg.senderId;
  if (msg.senderName !== undefined) payload.sender_name = msg.senderName;
  if (msg.senderRole !== undefined) payload.sender_role = msg.senderRole;
  if (msg.content !== undefined) payload.content = msg.content;
  if (msg.attachments !== undefined) payload.attachments = msg.attachments;
  return payload;
}
