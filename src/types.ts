export type UserRole = 'buyer' | 'vendor' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  location?: string;
  brandId?: string; // If role is vendor
  created_at: string;
}

export interface Brand {
  id: string;
  vendorId: string | null; // null = brand created by FITSz admin, owner not signed up yet
  name: string;
  slug: string;
  tagline: string;
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  location: string;
  state: string;
  country: string;
  email: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  website?: string;
  verified: boolean;
  featured?: boolean;
  suspended?: boolean;
  tier: 'established' | 'upcoming' | 'atelier';
  rating: number;
  totalSales: number;
  foundedYear: number;
  aesthetic: string;
  categories: string[];
}

export type ProductCategory = 
  | 'Polo Shirts'
  | 'Henleys'
  | 'Basic Tops'
  | 'Tank Tops'
  | 'Joggers'
  | 'Sweatpants'
  | 'Hoodies'
  | 'Belts'
  | 'Caps'
  | 'Jackets & Outerwear'
  | 'Native & Adire Fusion'
  | 'Footwear & Slides';

export type StockStatus = 'in_stock' | 'low_stock' | 'pre_order' | 'sold_out';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  brandId: string;
  brandName: string;
  title: string;
  slug: string;
  description: string;
  price: number; // in NGN (Nigerian Naira)
  originalPrice?: number;
  category: ProductCategory;
  sizes: string[]; // e.g. ['S', 'M', 'L', 'XL', 'XXL']
  colors: ColorOption[];
  images: string[];
  stock_status: StockStatus;
  stockCount: number;
  featured?: boolean;
  tags: string[];
  material: string;
  fitGuide: string;
  created_at: string;
  weightGsm?: string;
}

export type OrderStatus = 
  | 'inquiry'
  | 'pending'
  | 'confirmed'
  | 'in_production'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  attachments?: string[];
}

export interface OrderOrInquiry {
  id: string;
  referenceCode: string;
  type: 'order' | 'inquiry';
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  vendorId: string | null;
  brandId: string;
  brandName: string;
  productId: string;
  productTitle: string;
  productImage: string;
  productPrice: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  totalAmount: number;
  deliveryState: string;
  deliveryAddress: string;
  paymentMethod: 'bank_transfer' | 'paystack' | 'pay_on_delivery';
  status: OrderStatus;
  notes?: string;
  messages: OrderMessage[];
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  product: Product;
  selectedSize: string;
  selectedColor: ColorOption;
  quantity: number;
}

export interface CartCheckoutDetails {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryState: string;
  deliveryAddress: string;
  paymentMethod: 'bank_transfer' | 'paystack' | 'pay_on_delivery';
  notes?: string;
}

export interface CartCheckoutResult {
  created: OrderOrInquiry[];
  failed: { item: CartItem; message: string }[];
}

export interface FilterState {
  search: string;
  categories: ProductCategory[];
  sizes: string[];
  colors: string[];
  minPrice: number;
  maxPrice: number;
  brandIds: string[];
  stockStatus: StockStatus[];
  sortBy: 'newest' | 'price_low' | 'price_high' | 'popular';
}
