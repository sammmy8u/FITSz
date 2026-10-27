import React, { useState } from 'react';
import {
  Plus,
  Package,
  Inbox,
  Settings,
  TrendingUp,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  MessageCircle,
  Send,
  Upload,
  Image as ImageIcon,
  Edit2,
  Trash2,
  ChevronRight,
  ShieldCheck,
  Building2,
  Phone,
  Mail,
  DollarSign,
  Layers,
  Sparkles,
  ExternalLink,
  Save,
  RefreshCw,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  Brand,
  OrderOrInquiry,
  OrderStatus,
  Product,
  ProductCategory,
  StockStatus,
} from '../types';
import { VerifiedBadge } from './VerifiedBadge';

const CATEGORIES_LIST: ProductCategory[] = [
  'Polo Shirts',
  'Henleys',
  'Basic Tops',
  'Tank Tops',
  'Joggers',
  'Sweatpants',
  'Hoodies',
  'Belts',
  'Caps',
  'Jackets & Outerwear',
  'Native & Adire Fusion',
  'Footwear & Slides',
];

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'];

const PRESET_PRODUCT_IMAGES = [
  'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=80',
];

export const VendorDashboard: React.FC = () => {
  const {
    activeVendorBrand,
    brands,
    updateBrandProfile,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    orders,
    updateOrderStatus,
    sendOrderMessage,
    activeOrderThread,
    setActiveOrderThread,
    currentUser,
  } = useStore();

  // Glass tabs: 'brand_settings' (Brand), 'drops' (Products), 'inbox' (Inbox), 'analytics' (Analytics)
  const [activeTab, setActiveTab] = useState<'brand_settings' | 'drops' | 'inbox' | 'analytics'>('drops');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Vendor's specific products
  const vendorProducts = products.filter(
    (p) => p.brandId === activeVendorBrand.id || p.brandName === activeVendorBrand.name
  );

  // Vendor's incoming orders & inquiries
  const vendorOrders = orders.filter(
    (o) =>
      o.brandId === activeVendorBrand.id ||
      o.brandName === activeVendorBrand.name ||
      o.vendorId === currentUser?.id
  );

  // Order filter in inbox
  const [inboxFilter, setInboxFilter] = useState<'all' | 'orders' | 'inquiries' | 'pending' | 'shipped'>('all');
  const [inboxSearch, setInboxSearch] = useState('');
  const [chatReplyText, setChatReplyText] = useState('');

  const filteredOrders = vendorOrders.filter((ord) => {
    if (inboxFilter === 'orders' && ord.type !== 'order') return false;
    if (inboxFilter === 'inquiries' && ord.type !== 'inquiry') return false;
    if (inboxFilter === 'pending' && ord.status !== 'pending') return false;
    if (inboxFilter === 'shipped' && ord.status !== 'shipped' && ord.status !== 'delivered') return false;
    if (inboxSearch) {
      const q = inboxSearch.toLowerCase();
      return (
        ord.buyerName.toLowerCase().includes(q) ||
        ord.productTitle.toLowerCase().includes(q) ||
        ord.referenceCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Analytics Metrics
  const totalRevenue = (vendorOrders || [])
    .filter((o) => o && o.type === 'order' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const totalOrdersCount = (vendorOrders || []).filter((o) => o && o.type === 'order').length;
  const totalInquiriesCount = (vendorOrders || []).filter((o) => o && o.type === 'inquiry').length;

  const formatPrice = (amount: number) => {
    return '₦' + new Intl.NumberFormat('en-NG').format(amount);
  };

  // Form State for Drops Upload / Edit
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Hoodies');
  const [formPrice, setFormPrice] = useState('45000');
  const [formDescription, setFormDescription] = useState('');
  const [formMaterial, setFormMaterial] = useState('100% Combed Heavy Cotton');
  const [formWeightGsm, setFormWeightGsm] = useState('420 GSM');
  const [formStockCount, setFormStockCount] = useState('15');
  const [formSizes, setFormSizes] = useState<string[]>(['M', 'L', 'XL']);
  const [formImageUrl, setFormImageUrl] = useState(PRESET_PRODUCT_IMAGES[0]);

  // Open modal for editing
  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormTitle(prod.title);
    setFormCategory(prod.category);
    setFormPrice(prod.price.toString());
    setFormDescription(prod.description);
    setFormMaterial(prod.material || '');
    setFormWeightGsm(prod.weightGsm || '');
    setFormStockCount(prod.stockCount?.toString() || '10');
    setFormSizes(prod.sizes || ['M', 'L']);
    setFormImageUrl(prod.images[0] || PRESET_PRODUCT_IMAGES[0]);
    setShowUploadModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formPrice) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        title: formTitle,
        category: formCategory,
        price: Number(formPrice),
        description: formDescription,
        material: formMaterial,
        weightGsm: formWeightGsm,
        stockCount: Number(formStockCount),
        sizes: formSizes,
        images: [formImageUrl],
      });
    } else {
      addProduct({
        brandId: activeVendorBrand.id,
        brandName: activeVendorBrand.name,
        title: formTitle,
        slug: formTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: formDescription,
        price: Number(formPrice),
        category: formCategory,
        sizes: formSizes,
        colors: [
          { name: 'Onyx Black', hex: '#0A0506' },
          { name: 'Rich Burgundy', hex: '#5E1226' },
          { name: 'Gold Tip', hex: '#D4AF37' },
        ],
        images: [formImageUrl],
        stock_status: 'in_stock',
        stockCount: Number(formStockCount),
        featured: false,
        tags: ['New Drop', 'Nigerian Streetwear'],
        material: formMaterial,
        fitGuide: 'Oversized boxy streetwear drape.',
        weightGsm: formWeightGsm,
      });
    }

    setShowUploadModal(false);
    setEditingProduct(null);
  };

  return (
    <div className="relative z-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Studio Header Card */}
      <div className="glass-card p-6 sm:p-8 rounded-[32px] border-[#D4AF37]/35 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#D4AF37] ring-4 ring-[#0A0506] overflow-hidden bg-[#1E080F] shrink-0 shadow-xl flex items-center justify-center">
            {activeVendorBrand.logoUrl ? (
              <img
                src={activeVendorBrand.logoUrl}
                alt={activeVendorBrand.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-serif font-bold text-xl text-[#D4AF37]">
                {activeVendorBrand.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#F4EBDD]">
                {activeVendorBrand.name}
              </h1>
              {activeVendorBrand.verified && <VerifiedBadge size="sm" />}
            </div>
            <p className="text-xs text-[#CDBBA8]">
              {activeVendorBrand.tagline} • {activeVendorBrand.location}, {activeVendorBrand.state}
            </p>
            <div className="text-[11px] text-[#D4AF37] font-medium pt-0.5">
              WhatsApp: {activeVendorBrand.whatsapp} • {activeVendorBrand.email}
            </div>
          </div>
        </div>

        {/* Action Buttons & Brand Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setEditingProduct(null);
              setFormTitle('');
              setFormPrice('45000');
              setFormDescription('');
              setShowUploadModal(true);
            }}
            className="btn-gold px-5 py-2.5 text-xs font-bold gap-2 tracking-wider uppercase min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Post New Drop</span>
          </button>

          {/* Switch Brand for testing */}
          <div className="glass-pill px-3 py-1.5 text-xs flex items-center gap-2 border-[#D4AF37]/30">
            <span className="text-[#CDBBA8] text-[11px]">Studio:</span>
            <select
              value={activeVendorBrand.id}
              onChange={(e) => {
                const targetBrand = brands.find((b) => b.id === e.target.value);
                if (targetBrand && currentUser) {
                  currentUser.brandId = targetBrand.id;
                }
              }}
              className="bg-transparent text-[#F4EBDD] font-bold focus:outline-none cursor-pointer"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#0A0506] text-[#F4EBDD]">
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 sm:p-5 rounded-2xl border-[#D4AF37]/25 space-y-1">
          <span className="eyebrow-label text-[10px]">Total Revenue</span>
          <div className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
            {formatPrice(totalRevenue)}
          </div>
          <span className="text-[10px] text-[#7FE0A8] font-bold block">Protected in ₦</span>
        </div>

        <div className="glass-card p-4 sm:p-5 rounded-2xl border-[#D4AF37]/25 space-y-1">
          <span className="eyebrow-label text-[10px]">Direct Orders</span>
          <div className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
            {totalOrdersCount}
          </div>
          <span className="text-[10px] text-[#CDBBA8] block">Incoming buyer dispatches</span>
        </div>

        <div className="glass-card p-4 sm:p-5 rounded-2xl border-[#D4AF37]/25 space-y-1">
          <span className="eyebrow-label text-[10px]">Buyer Inquiries</span>
          <div className="text-xl sm:text-2xl font-serif font-bold text-[#F4EBDD]">
            {totalInquiriesCount}
          </div>
          <span className="text-[10px] text-[#CDBBA8] block">Direct brand conversations</span>
        </div>

        <div className="glass-card p-4 sm:p-5 rounded-2xl border-[#D4AF37]/25 space-y-1">
          <span className="eyebrow-label text-[10px]">Active Drops</span>
          <div className="text-xl sm:text-2xl font-serif font-bold text-[#D4AF37]">
            {vendorProducts.length}
          </div>
          <span className="text-[10px] text-[#7FE0A8] font-bold block">Live in Catalog</span>
        </div>
      </div>

      {/* Glass Tabs: Brand, Products, Inbox (per prompt spec) */}
      <div className="flex items-center gap-2 p-1.5 glass-card rounded-2xl border-[#D4AF37]/30 max-w-lg overflow-x-auto">
        <button
          onClick={() => setActiveTab('drops')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap ${
            activeTab === 'drops'
              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm'
              : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
          }`}
        >
          Products ({vendorProducts.length})
        </button>

        <button
          onClick={() => setActiveTab('inbox')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
            activeTab === 'inbox'
              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm'
              : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
          }`}
        >
          <span>Inbox</span>
          {vendorOrders.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#3B0A17] text-[#E8CB7A] text-[10px]">
              {vendorOrders.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('brand_settings')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap ${
            activeTab === 'brand_settings'
              ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm'
              : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
          }`}
        >
          Brand Studio
        </button>
      </div>

      {/* TAB 1: PRODUCTS INVENTORY TABLE */}
      {activeTab === 'drops' && (
        <div className="glass-card rounded-[32px] border-[#D4AF37]/30 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F4EBDD]">
              <thead className="bg-[#1E080F]/80 text-[#D4AF37] uppercase text-[10px] tracking-wider border-b border-white/10 font-bold">
                <tr>
                  <th className="py-4 px-6">Item Drop</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Sizes</th>
                  <th className="py-4 px-6">Stock Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {vendorProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#CDBBA8]">
                      No pieces listed yet. Click &ldquo;Post New Drop&rdquo; above!
                    </td>
                  </tr>
                ) : (
                  vendorProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#1E080F] border border-white/10 shrink-0">
                            <img
                              src={prod.images[0]}
                              alt={prod.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="max-w-xs">
                            <div className="font-serif font-bold text-sm text-[#F4EBDD] line-clamp-1">
                              {prod.title}
                            </div>
                            <div className="text-[11px] text-[#CDBBA8]">
                              {prod.weightGsm || '420 GSM'} • {prod.material?.slice(0, 30)}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-[#E8CB7A] font-medium">
                        {prod.category}
                      </td>

                      <td className="py-4 px-6 font-serif font-bold text-sm text-[#F4EBDD]">
                        {formatPrice(prod.price)}
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          {prod.sizes.map((sz) => (
                            <span
                              key={sz}
                              className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-bold text-[#CDBBA8]"
                            >
                              {sz}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <select
                          value={prod.stock_status}
                          onChange={(e) =>
                            updateProduct(prod.id, {
                              stock_status: e.target.value as StockStatus,
                            })
                          }
                          className="glass-pill px-3 py-1 text-[11px] font-bold bg-[#0A0506]/90 border-[#D4AF37]/40 text-[#F4EBDD] cursor-pointer"
                        >
                          <option value="in_stock" className="bg-[#0A0506] text-[#7FE0A8]">
                            In Stock
                          </option>
                          <option value="low_stock" className="bg-[#0A0506] text-[#E8CB7A]">
                            Low Stock
                          </option>
                          <option value="pre_order" className="bg-[#0A0506] text-[#38BDF8]">
                            Pre-Order
                          </option>
                          <option value="sold_out" className="bg-[#0A0506] text-[#E7A3A3]">
                            Sold Out
                          </option>
                        </select>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(prod)}
                            className="p-2 rounded-lg glass-pill text-[#D4AF37] hover:text-[#E8CB7A]"
                            title="Edit Piece"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProduct(prod.id)}
                            className="p-2 rounded-lg glass-pill text-[#E7A3A3] hover:text-red-400"
                            title="Delete Piece"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INBOX (ORDERS & INQUIRIES) */}
      {activeTab === 'inbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Orders List (Left) */}
          <div className="lg:col-span-5 glass-card rounded-[32px] border-[#D4AF37]/30 p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="eyebrow-label text-xs">Customer Messages</span>
              <span className="text-xs text-[#CDBBA8]">{filteredOrders.length} records</span>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#CDBBA8]">
                No orders or customer inquiries in your inbox yet.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
                {filteredOrders.map((ord) => {
                  const isSelected = activeOrderThread?.id === ord.id;
                  return (
                    <div
                      key={ord.id}
                      onClick={() => setActiveOrderThread(ord)}
                      className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-[#3B0A17]/70 border-[#D4AF37] shadow-lg'
                          : 'glass-card border-white/10 hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-[#E8CB7A]">{ord.referenceCode}</span>
                        <span className="text-[10px] text-[#CDBBA8] uppercase">
                          {ord.type === 'order' ? 'Direct Order' : 'Inquiry'}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-[#F4EBDD] truncate">
                        {ord.buyerName} • {ord.productTitle}
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/10 text-[11px]">
                        <span className="font-serif font-bold text-[#F4EBDD]">
                          {formatPrice(ord.totalAmount)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ord.status === 'confirmed' || ord.status === 'delivered'
                              ? 'bg-emerald-500/20 text-[#7FE0A8]'
                              : ord.status === 'shipped'
                              ? 'bg-blue-500/20 text-[#38BDF8]'
                              : 'bg-amber-500/20 text-[#E8CB7A]'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Conversation & Order Management (Right) */}
          <div className="lg:col-span-7 glass-card rounded-[32px] border-[#D4AF37]/30 p-6 space-y-5 shadow-xl">
            {activeOrderThread ? (
              <div className="space-y-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <span className="text-xs text-[#D4AF37] font-bold uppercase tracking-wider">
                      {activeOrderThread.referenceCode} • {activeOrderThread.buyerName}
                    </span>
                    <h3 className="text-lg font-serif font-bold text-[#F4EBDD]">
                      {activeOrderThread.productTitle}
                    </h3>
                    <p className="text-xs text-[#CDBBA8]">
                      Delivery: {activeOrderThread.deliveryAddress}, {activeOrderThread.deliveryState} • Phone: {activeOrderThread.buyerPhone}
                    </p>
                  </div>

                  {/* Status update selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#CDBBA8]">Status:</span>
                    <select
                      value={activeOrderThread.status}
                      onChange={(e) =>
                        updateOrderStatus(activeOrderThread.id, e.target.value as OrderStatus)
                      }
                      className="glass-pill px-3 py-1.5 text-xs font-bold bg-[#0A0506] border-[#D4AF37]/40 text-[#F4EBDD] cursor-pointer"
                    >
                      <option value="pending" className="bg-[#0A0506]">Pending</option>
                      <option value="confirmed" className="bg-[#0A0506]">Confirmed</option>
                      <option value="in_production" className="bg-[#0A0506]">In Production</option>
                      <option value="shipped" className="bg-[#0A0506]">Shipped / In Transit</option>
                      <option value="delivered" className="bg-[#0A0506]">Delivered</option>
                      <option value="cancelled" className="bg-[#0A0506]">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Message Log */}
                <div className="space-y-3 min-h-[220px] max-h-[300px] overflow-y-auto p-3 rounded-2xl bg-[#0A0506]/50 border border-white/5">
                  {(!activeOrderThread.messages || activeOrderThread.messages.length === 0) ? (
                    <div className="text-center text-xs text-[#CDBBA8] py-8">
                      No chat messages in this thread yet. Send a direct dispatch update below!
                    </div>
                  ) : (
                    activeOrderThread.messages.map((m) => {
                      const isMe = m.senderRole === 'vendor';
                      return (
                        <div
                          key={m.id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-sm p-3 rounded-2xl text-xs space-y-1 ${
                              isMe
                                ? 'bg-gradient-to-r from-[#5E1226] to-[#3B0A17] text-[#F4EBDD] border border-[#D4AF37]/30'
                                : 'glass-card border-white/10 text-[#F4EBDD]'
                            }`}
                          >
                            <div className="text-[10px] text-[#D4AF37] font-semibold">
                              {m.senderName} ({m.senderRole})
                            </div>
                            <p className="leading-relaxed">{m.content}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Reply Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatReplyText.trim()) return;
                    sendOrderMessage(activeOrderThread.id, chatReplyText.trim());
                    setChatReplyText('');
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Type dispatch update or message to customer..."
                    value={chatReplyText}
                    onChange={(e) => setChatReplyText(e.target.value)}
                    className="flex-1 glass-card px-4 py-3 rounded-2xl border-[#D4AF37]/30 text-xs text-[#F4EBDD] placeholder-[#CDBBA8]/60 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    className="btn-gold px-5 py-3 text-xs font-bold uppercase min-h-[44px] gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-16 text-xs text-[#CDBBA8] space-y-2">
                <Inbox className="w-8 h-8 text-[#D4AF37] mx-auto opacity-70" />
                <p>Select an order or inquiry on the left to review details and chat.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BRAND STUDIO PROFILE FORM */}
      {activeTab === 'brand_settings' && (
        <div className="glass-card rounded-[32px] border-[#D4AF37]/30 p-6 sm:p-10 shadow-2xl space-y-6 max-w-3xl">
          <div className="space-y-1 pb-4 border-b border-white/10">
            <span className="eyebrow-label text-xs">Studio Profile</span>
            <h2 className="text-2xl font-serif font-bold text-[#F4EBDD]">
              Brand Atelier Information
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert('Brand profile settings saved successfully.');
            }}
            className="space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={activeVendorBrand.name}
                  onChange={(e) =>
                    updateBrandProfile(activeVendorBrand.id, { name: e.target.value })
                  }
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Tagline
                </label>
                <input
                  type="text"
                  value={activeVendorBrand.tagline}
                  onChange={(e) =>
                    updateBrandProfile(activeVendorBrand.id, { tagline: e.target.value })
                  }
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#F4EBDD] block">
                Atelier Bio & Story
              </label>
              <textarea
                rows={3}
                value={activeVendorBrand.bio}
                onChange={(e) =>
                  updateBrandProfile(activeVendorBrand.id, { bio: e.target.value })
                }
                className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Location (City & State)
                </label>
                <input
                  type="text"
                  value={activeVendorBrand.location}
                  onChange={(e) =>
                    updateBrandProfile(activeVendorBrand.id, { location: e.target.value })
                  }
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  WhatsApp Contact
                </label>
                <input
                  type="text"
                  value={activeVendorBrand.whatsapp}
                  onChange={(e) =>
                    updateBrandProfile(activeVendorBrand.id, { whatsapp: e.target.value })
                  }
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="btn-gold px-8 py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                Save Brand Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: POST / EDIT NEW DROP */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md"
            onClick={() => setShowUploadModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg glass-surface rounded-[32px] p-6 sm:p-8 border border-[#D4AF37]/35 shadow-2xl space-y-5 my-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-xl font-serif font-bold text-[#F4EBDD]">
                {editingProduct ? 'Edit Piece Drop' : 'Post New Clothing Drop'}
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Piece Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lagoon Heavyweight Pullover Hoodie"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                    className="w-full glass-card px-3 py-2.5 rounded-xl border-[#D4AF37]/30 bg-[#0A0506] text-[#F4EBDD] focus:outline-none"
                  >
                    {CATEGORIES_LIST.map((c) => (
                      <option key={c} value={c} className="bg-[#0A0506]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">
                    Price (₦ NGN)
                  </label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Fabric details, silhouette cut, and drop notes..."
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">
                    Material
                  </label>
                  <input
                    type="text"
                    value={formMaterial}
                    onChange={(e) => setFormMaterial(e.target.value)}
                    className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#F4EBDD] block">
                    Fabric Weight / GSM
                  </label>
                  <input
                    type="text"
                    value={formWeightGsm}
                    onChange={(e) => setFormWeightGsm(e.target.value)}
                    className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_SIZES.map((sz) => {
                    const isSelected = formSizes.includes(sz);
                    return (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => {
                          if (isSelected) {
                            setFormSizes(formSizes.filter((s) => s !== sz));
                          } else {
                            setFormSizes([...formSizes, sz]);
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-[#D4AF37] text-[#0A0506]'
                            : 'glass-pill text-[#CDBBA8]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="btn-gold w-full py-3 text-xs font-bold uppercase min-h-[44px]"
              >
                {editingProduct ? 'Save Piece Updates' : 'Publish to Catalog'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
