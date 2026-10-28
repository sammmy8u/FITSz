import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Brand,
  CartItem,
  CartCheckoutDetails,
  CartCheckoutResult,
  FilterState,
  OrderMessage,
  OrderOrInquiry,
  OrderStatus,
  Product,
  ProductCategory,
  UserProfile,
  UserRole,
} from '../types';
import {
  INITIAL_BRANDS,
  INITIAL_PRODUCTS,
} from '../data/initialData';
import {
  supabase,
  isSupabaseConfigured,
  mapBrandFromDB,
  mapBrandToDB,
  mapProductFromDB,
  mapProductToDB,
  mapOrderFromDB,
  mapOrderToDB,
  mapMessageFromDB,
  mapMessageToDB,
  mapProfileFromDB,
} from '../lib/supabase';

interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'message' | 'success' | 'info' | 'error';
  timestamp: Date;
}

export type ViewName =
  | 'home'
  | 'marketplace'
  | 'catalog'
  | 'brands'
  | 'lookbook'
  | 'vendor_dashboard'
  | 'buyer_orders'
  | 'admin'
  | 'about'
  | 'terms'
  | 'privacy';

// Real web addresses for each page (fitsz.ng/admin, fitsz.ng/vendor ...)
const VIEW_PATHS: Record<ViewName, string> = {
  home: '/',
  marketplace: '/shop',
  catalog: '/shop',
  brands: '/brands',
  lookbook: '/lookbook',
  vendor_dashboard: '/vendor',
  buyer_orders: '/orders',
  admin: '/admin',
  about: '/about',
  terms: '/terms',
  privacy: '/privacy',
};

const viewFromPath = (rawPath: string): ViewName => {
  const path = rawPath.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
  if (path === '/vendor' || path.startsWith('/vendor/')) return 'vendor_dashboard';
  const hit = (Object.entries(VIEW_PATHS) as [ViewName, string][]).find(([view, p]) => view !== 'marketplace' && p === path);
  return hit ? hit[0] : 'home';
};

const makeSlug = (text: string) =>
  (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';

interface StoreContextType {
  // Profiles & Auth
  currentUser: UserProfile | null;
  currentRole: UserRole;
  switchRole: (role: UserRole) => void;
  logout: () => Promise<void>;
  loginWithGoogle: (role?: UserRole) => Promise<void>;
  signUpWithGoogle: (role?: UserRole) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signUpWithEmail: (data: { email: string; password: string; fullName: string; role: UserRole; brandName?: string; phone?: string }) => Promise<{ success: boolean; message?: string; needsConfirmation?: boolean }>;
  authModalMode: 'signin' | 'signup';
  setAuthModalMode: React.Dispatch<React.SetStateAction<'signin' | 'signup'>>;
  authModalPrompt: string | null;
  openAuthModal: (mode?: 'signin' | 'signup', prompt?: string, onAuthenticated?: () => void) => void;

  // Brands
  brands: Brand[];
  activeVendorBrand: Brand | null;
  updateBrandProfile: (brandId: string, updates: Partial<Brand>) => Promise<void>;
  createBrandOnboarding: (newBrand: Omit<Brand, 'id' | 'vendorId' | 'totalSales' | 'rating' | 'verified' | 'featured' | 'suspended'>) => Promise<Brand>;

  // Products
  products: Product[];
  addProduct: (productData: Omit<Product, 'id' | 'created_at'>) => Promise<Product>;
  updateProduct: (productId: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Filtering & Search
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  filteredProducts: Product[];

  // Modals & Navigation Views
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  selectedBrand: Brand | null;
  setSelectedBrand: (brand: Brand | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isOrderModalOpen: boolean;
  setIsOrderModalOpen: (open: boolean) => void;
  isInquiryModalOpen: boolean;
  setIsInquiryModalOpen: (open: boolean) => void;
  isSupabaseModalOpen: boolean;
  setIsSupabaseModalOpen: (open: boolean) => void;
  activeView: ViewName;
  setActiveView: (view: ViewName) => void;

  // Loading + health
  authLoading: boolean;
  dataReady: boolean;
  dataError: string | null;
  refreshData: () => Promise<void>;

  // Admin and Moderation
  isAdmin: boolean;
  toggleBrandVerified: (brandId: string) => Promise<void>;
  toggleBrandFeatured: (brandId: string) => Promise<void>;
  toggleBrandSuspended: (brandId: string) => Promise<void>;
  toggleProductFeatured: (productId: string) => Promise<void>;
  adminCreateBrand: (input: Partial<Brand> & { name: string }) => Promise<Brand>;
  adminDeleteBrand: (brandId: string) => Promise<void>;
  adminAssignBrandOwner: (brandId: string, ownerEmail: string | null) => Promise<void>;
  adminListProfiles: () => Promise<UserProfile[]>;
  adminSetUserRole: (userId: string, role: UserRole) => Promise<void>;

  // Orders & Messaging
  orders: OrderOrInquiry[];
  createOrderOrInquiry: (data: Omit<OrderOrInquiry, 'id' | 'referenceCode' | 'created_at' | 'updated_at' | 'messages'>, initialMessage?: string, opts?: { silent?: boolean }) => Promise<OrderOrInquiry>;
  checkoutCart: (details: CartCheckoutDetails) => Promise<CartCheckoutResult>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  sendOrderMessage: (orderId: string, content: string) => Promise<void>;
  activeOrderThread: OrderOrInquiry | null;
  setActiveOrderThread: (order: OrderOrInquiry | null) => void;

  // Cart & Wishlist
  cart: CartItem[];
  addToCart: (product: Product, size: string, color: { name: string; hex: string }, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Real-time Notifications
  notifications: ToastNotification[];
  dismissNotification: (id: string) => void;
  triggerConfetti: () => void;
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  categories: [],
  sizes: [],
  colors: [],
  minPrice: 0,
  maxPrice: 200000,
  brandIds: [],
  stockStatus: [],
  sortBy: 'newest',
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Visitors start signed out (guest)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>('buyer');

  // Core Data loaded from Supabase queries (with fallback to INITIAL data)
  // Live site: starts empty and is filled from Supabase. Demo data only appears when no Supabase keys are set.
  const [brands, setBrands] = useState<Brand[]>(isSupabaseConfigured ? [] : INITIAL_BRANDS);
  const [products, setProducts] = useState<Product[]>(isSupabaseConfigured ? [] : INITIAL_PRODUCTS);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataReady, setDataReady] = useState<boolean>(!isSupabaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderOrInquiry[]>([]);

  // Cart and Wishlist (persisted in session/localStorage for shopper shopping bag continuity)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fitsz_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((item: any) => item && item.product) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fitsz_wishlist');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [activeOrderThread, setActiveOrderThread] = useState<OrderOrInquiry | null>(null);

  // Modals & Navigation
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [authModalPrompt, setAuthModalPrompt] = useState<string | null>(null);
  const [postAuthCallback, setPostAuthCallback] = useState<(() => void) | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [activeView, setActiveViewState] = useState<ViewName>(() =>
    typeof window !== 'undefined' ? viewFromPath(window.location.pathname) : 'home'
  );
  const setActiveView = useCallback((view: ViewName) => {
    setActiveViewState(view);
    try {
      const target = VIEW_PATHS[view];
      if (window.location.pathname !== target) window.history.pushState({}, '', target);
      window.scrollTo({ top: 0 });
    } catch {
      /* some previews block the address bar; the page still switches */
    }
  }, []);
  useEffect(() => {
    const onBack = () => setActiveViewState(viewFromPath(window.location.pathname));
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);

  // Notifications
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  // Admin status is strictly determined by profiles.role === 'admin'
  const isAdmin = currentUser?.role === 'admin';

  const addNotification = useCallback((title: string, message: string, type: 'order' | 'message' | 'success' | 'info') => {
    const newNote: ToastNotification = {
      id: 'notif_' + Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date(),
    };
    setNotifications((prev) => [newNote, ...prev.slice(0, 4)]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newNote.id));
    }, 6000);
  }, []);

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#E8CB7A', '#5E1226', '#3B0A17'],
    });
  };

  // ----------------------------------------------------
  // SHARED HELPERS
  // ----------------------------------------------------
  // Show the real error to the person and stop. Nothing pretends to have worked.
  const describeError = (err: any): string => {
    let message: string = err?.message || String(err);
    if (err?.code === 'PGRST116') message = 'That change was not saved. You may not have permission, or it no longer exists.';
    if (err?.code === '42501') message = 'You do not have permission to do that.';
    if (err?.code === '23503') message = 'This piece is no longer available from the brand.';
    return message;
  };
  const fail = (title: string, err: any): never => {
    const message = describeError(err);
    addNotification(title, message, 'error');
    throw new Error(message);
  };

  // ----------------------------------------------------
  // DATA FETCHING VIA SUPABASE QUERIES
  // ----------------------------------------------------
  const fetchBrands = useCallback(async (): Promise<string | null> => {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase.from('brands').select('*').order('name', { ascending: true });
    if (error) {
      console.warn('Could not load brands:', error.message);
      return `Brands: ${error.message}`;
    }
    setBrands((data || []).map(mapBrandFromDB));
    return null;
  }, []);

  const fetchProducts = useCallback(async (): Promise<string | null> => {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) {
      console.warn('Could not load products:', error.message);
      return `Products: ${error.message}`;
    }
    setProducts((data || []).map(mapProductFromDB));
    return null;
  }, []);

  const fetchOrders = useCallback(async (userId?: string) => {
    if (!isSupabaseConfigured || !userId) return;
    const { data, error } = await supabase
      .from('orders_inquiries')
      .select('*, order_messages(*)')
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Could not load orders:', error.message);
      return;
    }
    setOrders(
      (data || []).map((ord: any) => {
        const msgs: OrderMessage[] = Array.isArray(ord.order_messages)
          ? ord.order_messages
              .map(mapMessageFromDB)
              .sort((a: OrderMessage, b: OrderMessage) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
          : [];
        return mapOrderFromDB(ord, msgs);
      })
    );
  }, []);

  const refreshData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const errs = (await Promise.all([fetchBrands(), fetchProducts(), fetchOrders(currentUser?.id)])).filter(
      (e) => typeof e === 'string'
    ) as string[];
    setDataError(errs.length ? errs.join(' • ') : null);
  }, [fetchBrands, fetchProducts, fetchOrders, currentUser?.id]);

  // A vendor account always has exactly one brand. Created from the brand name typed at sign-up.
  const ensureBrandForVendor = useCallback(async (profile: UserProfile, brandName?: string): Promise<Brand | null> => {
    const { data: existing } = await supabase.from('brands').select('*').eq('vendor_id', profile.id).maybeSingle();
    let row: any = existing;
    if (!row) {
      const title = (brandName || '').trim() || `${profile.fullName || 'My'} Atelier`;
      const base = makeSlug(title);
      for (let attempt = 0; attempt < 3 && !row; attempt++) {
        const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
        const { data, error } = await supabase
          .from('brands')
          .insert({
            vendor_id: profile.id,
            name: title,
            slug,
            tagline: '',
            bio: '',
            email: profile.email,
            phone: profile.phone || '',
            whatsapp: profile.phone || '',
            instagram: '',
          })
          .select()
          .single();
        if (data) row = data;
        else if (error && error.code !== '23505') {
          console.warn('Could not create brand for vendor:', error.message);
          return null;
        }
      }
    }
    if (!row) return null;
    await supabase.from('profiles').update({ brand_id: row.id }).eq('id', profile.id);
    const brand = mapBrandFromDB(row);
    setBrands((prev) => (prev.some((b) => b.id === brand.id) ? prev : [brand, ...prev]));
    return brand;
  }, []);

  // ----------------------------------------------------
  // PROFILE LOADER HELPER
  // ----------------------------------------------------
  const profileLoads = useRef<Map<string, Promise<void>>>(new Map());
  const lastUserId = useRef<string | null>(null);

  const loadUserProfile = useCallback(
    (userId: string, authUserEmail?: string, metaData?: any): Promise<void> => {
      if (!isSupabaseConfigured) return Promise.resolve();
      const running = profileLoads.current.get(userId);
      if (running) return running;

      const job = (async () => {
        try {
          let { data: profileData } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();

          if (!profileData && authUserEmail) {
            // The sign-up trigger normally creates this row. Create it ourselves if it is missing.
            const { data: inserted } = await supabase
              .from('profiles')
              .insert({
                id: userId,
                email: authUserEmail,
                full_name: metaData?.full_name || authUserEmail.split('@')[0],
                role: metaData?.role === 'vendor' ? 'vendor' : 'buyer',
                phone: metaData?.phone || null,
                avatar_url:
                  metaData?.avatar_url ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(authUserEmail)}`,
              })
              .select()
              .single();
            profileData = inserted;
          }
          if (!profileData) return;

          let mapped = mapProfileFromDB(profileData);

          // Google sign-in cannot carry the Shopper / Brand Owner choice, so it is remembered here for 15 minutes.
          let pendingVendor = false;
          try {
            const raw = localStorage.getItem('fitsz_pending_role');
            if (raw) {
              localStorage.removeItem('fitsz_pending_role');
              const parsed = JSON.parse(raw);
              pendingVendor = parsed?.role === 'vendor' && Date.now() - Number(parsed?.at || 0) < 15 * 60 * 1000;
            }
          } catch {
            /* storage unavailable */
          }
          if (pendingVendor && mapped.role === 'buyer') {
            const { data: upgraded } = await supabase
              .from('profiles')
              .update({ role: 'vendor' })
              .eq('id', userId)
              .select()
              .single();
            if (upgraded) mapped = mapProfileFromDB(upgraded);
          }

          if (mapped.role === 'vendor' && !mapped.brandId) {
            const brand = await ensureBrandForVendor(mapped, metaData?.brand_name);
            if (brand) mapped = { ...mapped, brandId: brand.id };
          }

          setCurrentUser(mapped);
          setCurrentRole(mapped.role);
          fetchOrders(mapped.id);
        } catch (err: any) {
          console.warn('Error loading user profile from Supabase:', err?.message);
        }
      })().finally(() => {
        profileLoads.current.delete(userId);
      });

      profileLoads.current.set(userId, job);
      return job;
    },
    [fetchOrders, ensureBrandForVendor]
  );

  // ----------------------------------------------------
  // INITIAL LOAD & AUTH STATE LISTENER
  // ----------------------------------------------------
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      setDataReady(true);
      return;
    }
    let active = true;

    (async () => {
      const errs = (await Promise.all([fetchBrands(), fetchProducts()])).filter((e) => typeof e === 'string') as string[];
      if (!active) return;
      setDataError(errs.length ? errs.join(' • ') : null);
      setDataReady(true);
    })();

    // never leave the admin / vendor pages spinning if the auth service is slow
    const safety = setTimeout(() => active && setAuthLoading(false), 5000);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Run outside the callback: calling Supabase from inside it can deadlock the auth client.
      setTimeout(async () => {
        if (!active) return;
        if (session?.user) {
          if (lastUserId.current !== session.user.id) {
            lastUserId.current = session.user.id;
            await loadUserProfile(session.user.id, session.user.email, session.user.user_metadata);
            fetchBrands();
            fetchProducts();
          }
        } else {
          const wasSignedIn = lastUserId.current !== null;
          lastUserId.current = null;
          setCurrentUser(null);
          setCurrentRole('buyer');
          setOrders([]);
          if (wasSignedIn) {
            fetchBrands();
            fetchProducts();
          }
        }
        if (active) setAuthLoading(false);
      }, 0);
    });

    return () => {
      active = false;
      clearTimeout(safety);
      subscription.unsubscribe();
    };
  }, [fetchBrands, fetchProducts, loadUserProfile]);

  // ----------------------------------------------------
  // SUPABASE REALTIME SUBSCRIPTION
  // Live updates for orders_inquiries and order_messages (the database only sends rows this person may see)
  // ----------------------------------------------------
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUser?.id) return;
    const uid = currentUser.id;
    const admin = currentUser.role === 'admin';

    const channel = supabase
      .channel(`fitsz-inbox-${uid}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders_inquiries' }, (payload) => {
        const incoming = mapOrderFromDB(payload.new, []);
        setOrders((prev) => (prev.some((o) => o.id === incoming.id) ? prev : [incoming, ...prev]));
        // tell the brand owner (or you, for brands that have no owner yet) - not the buyer who just sent it
        if (incoming.buyerId !== uid && (incoming.vendorId === uid || admin)) {
          addNotification(
            incoming.type === 'order' ? 'New Order Request! 🛍️' : 'New Direct Inquiry! 💬',
            `Ref ${incoming.referenceCode} for ${incoming.productTitle} received.`,
            'order'
          );
          triggerConfetti();
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders_inquiries' }, (payload) => {
        const updated = mapOrderFromDB(payload.new);
        setOrders((prev) =>
          prev.map((ord) => (ord.id === updated.id ? { ...ord, ...updated, messages: ord.messages } : ord))
        );
        setActiveOrderThread((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated, messages: prev.messages } : prev));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'order_messages' }, (payload) => {
        const msg = mapMessageFromDB(payload.new);
        setOrders((prev) =>
          prev.map((ord) =>
            ord.id !== msg.orderId || ord.messages.some((m) => m.id === msg.id)
              ? ord
              : { ...ord, messages: [...ord.messages, msg], updated_at: msg.timestamp }
          )
        );
        setActiveOrderThread((prev) =>
          prev && prev.id === msg.orderId && !prev.messages.some((m) => m.id === msg.id)
            ? { ...prev, messages: [...prev.messages, msg] }
            : prev
        );
        if (msg.senderId !== uid) {
          addNotification('New Message Received 💬', `${msg.senderName}: "${msg.content.slice(0, 45)}${msg.content.length > 45 ? '...' : ''}"`, 'message');
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, currentUser?.role, addNotification]);

  // Sync Cart and Wishlist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('fitsz_cart', JSON.stringify(cart));
    } catch {
      /* storage unavailable */
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('fitsz_wishlist', JSON.stringify(wishlist));
    } catch {
      /* storage unavailable */
    }
  }, [wishlist]);


  // Active vendor brand calculation
  const activeVendorBrand =
    (currentUser?.brandId ? brands.find((b) => b.id === currentUser.brandId) : null) ||
    brands.find((b) => b.vendorId === currentUser?.id) ||
    brands[0] ||
    INITIAL_BRANDS[0];

  const openAuthModal = (mode: 'signin' | 'signup' = 'signin', prompt?: string, onAuthenticated?: () => void) => {
    setAuthModalMode(mode);
    setAuthModalPrompt(prompt || null);
    if (onAuthenticated) {
      setPostAuthCallback(() => onAuthenticated);
    } else {
      setPostAuthCallback(null);
    }
    setIsAuthModalOpen(true);
  };

  const executePostAuth = () => {
    if (postAuthCallback) {
      setTimeout(() => {
        postAuthCallback();
        setPostAuthCallback(null);
      }, 100);
    }
  };

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
  };

  // ----------------------------------------------------
  // AUTHENTICATION METHODS (Real Supabase Auth)
  // ----------------------------------------------------
  const friendlyAuthError = (message: string) => {
    const m = (message || '').toLowerCase();
    if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the FITSz verification link.';
    if (m.includes('invalid login credentials')) return 'Wrong email or password.';
    if (m.includes('already registered')) return 'An account with this email already exists. Please sign in.';
    if (m.includes('provider is not enabled') || m.includes('unsupported provider')) return 'Google sign-in is not switched on yet. Please use email and password.';
    return message;
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    lastUserId.current = null;
    setCurrentUser(null);
    setCurrentRole('buyer');
    setOrders([]);
    if (activeView === 'admin' || activeView === 'vendor_dashboard' || activeView === 'buyer_orders') {
      setActiveView('home');
    }
    addNotification('Signed Out', 'You are now browsing as a Guest shopper', 'info');
  };

  const loginWithGoogle = async (role: UserRole = 'buyer') => {
    if (!isSupabaseConfigured) {
      addNotification('Supabase Not Configured', 'Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.', 'info');
      return;
    }
    try {
      localStorage.setItem('fitsz_pending_role', JSON.stringify({ role, at: Date.now() }));
    } catch {
      /* storage unavailable */
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) {
      throw new Error(friendlyAuthError(error.message));
    }
  };

  const signUpWithGoogle = async (role: UserRole = 'buyer') => {
    return loginWithGoogle(role);
  };

  const loginWithEmail = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    if (!isSupabaseConfigured) {
      return { success: false, message: 'Supabase credentials not configured. Please supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { success: false, message: friendlyAuthError(error.message) };
    }

    if (data.user) {
      lastUserId.current = data.user.id;
      await loadUserProfile(data.user.id, data.user.email, data.user.user_metadata);
      fetchBrands();
      fetchProducts();
      addNotification('Signed In Successfully', `Welcome back to FITSz!`, 'success');
      executePostAuth();
      return { success: true };
    }

    return { success: false, message: 'Could not complete sign in.' };
  };

  const signUpWithEmail = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
    brandName?: string;
    phone?: string;
  }): Promise<{ success: boolean; message?: string; needsConfirmation?: boolean }> => {
    if (!isSupabaseConfigured) {
      return { success: false, message: 'Supabase credentials not configured. Please supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email.trim(),
      password: data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: data.fullName,
          role: data.role === 'vendor' ? 'vendor' : 'buyer',
          phone: data.phone,
          brand_name: data.brandName,
        },
      },
    });

    if (error) {
      return { success: false, message: friendlyAuthError(error.message) };
    }

    // Supabase answers "success" with an empty identities list when the email already has an account
    if (authData.user && Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
      return { success: false, message: 'An account with this email already exists. Please sign in instead.' };
    }

    // "Confirm email" is on: there is no session until they click the link in their inbox.
    // Their brand is created automatically the first time they sign in after confirming.
    if (!authData.session || !authData.user) {
      return {
        success: true,
        needsConfirmation: true,
        message: `We sent a verification link to ${data.email.trim()}. Open it to confirm your email, then sign in.`,
      };
    }

    lastUserId.current = authData.user.id;
    await loadUserProfile(authData.user.id, data.email, authData.user.user_metadata);
    fetchBrands();
    fetchProducts();
    addNotification('Account Created!', `Welcome to FITSz, ${data.fullName}!`, 'success');
    executePostAuth();
    return { success: true };
  };

  // ----------------------------------------------------
  // BRAND MANAGEMENT
  // Every save below goes to the database. If it fails the person is told and the screen goes back.
  // ----------------------------------------------------
  const PROTECTED_BRAND_COLUMNS = ['verified', 'featured', 'suspended', 'tier', 'rating', 'total_sales'];

  const updateBrandProfile = async (brandId: string, updates: Partial<Brand>) => {
    const before = brands.find((b) => b.id === brandId);
    setBrands((prev) => prev.map((b) => (b.id === brandId ? { ...b, ...updates } : b)));
    if (!isSupabaseConfigured) return;

    const payload = mapBrandToDB(updates);
    delete payload.id;
    delete payload.vendor_id;
    if (!isAdmin) PROTECTED_BRAND_COLUMNS.forEach((k) => delete payload[k]);
    if (Object.keys(payload).length === 0) return;

    const { data, error } = await supabase.from('brands').update(payload).eq('id', brandId).select().single();
    if (error || !data) {
      if (before) setBrands((prev) => prev.map((b) => (b.id === brandId ? before : b)));
      fail('Could not save changes', error || new Error('Nothing was saved.'));
    }
  };

  const createBrandOnboarding = async (
    newBrandData: Omit<Brand, 'id' | 'vendorId' | 'totalSales' | 'rating' | 'verified' | 'featured' | 'suspended'>
  ): Promise<Brand> => {
    if (!isSupabaseConfigured) {
      const demo: Brand = {
        ...newBrandData,
        id: 'brand_' + Math.random().toString(36).substr(2, 9),
        vendorId: currentUser?.id || 'guest_vendor',
        rating: 5.0,
        totalSales: 0,
        verified: false,
        featured: false,
        suspended: false,
      };
      setBrands((prev) => [demo, ...prev]);
      return demo;
    }
    if (!currentUser) fail('Sign in first', new Error('Please sign in to create your brand.'));
    const payload = mapBrandToDB({ ...newBrandData, vendorId: currentUser!.id });
    delete payload.id;
    const { data, error } = await supabase.from('brands').insert(payload).select().single();
    if (error || !data) return fail('Could not create brand', error || new Error('Brand was not created.'));
    const brand = mapBrandFromDB(data);
    setBrands((prev) => [brand, ...prev]);
    await supabase.from('profiles').update({ brand_id: brand.id, role: 'vendor' }).eq('id', currentUser!.id);
    setCurrentUser((prev) => (prev ? { ...prev, brandId: brand.id, role: 'vendor' } : null));
    setCurrentRole('vendor');
    addNotification('Brand Studio Created!', `${brand.name} is now registered on FITSz!`, 'success');
    return brand;
  };

  // ----------------------------------------------------
  // PRODUCT MANAGEMENT
  // ----------------------------------------------------
  const addProduct = async (productData: Omit<Product, 'id' | 'created_at'>): Promise<Product> => {
    if (!isSupabaseConfigured) {
      const demo: Product = {
        ...productData,
        id: 'prod_' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString(),
      };
      setProducts((prev) => [demo, ...prev]);
      return demo;
    }
    const payload = mapProductToDB(productData);
    delete payload.id;
    if (!payload.slug) payload.slug = `${makeSlug(productData.title)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await supabase.from('products').insert(payload).select().single();
    if (error || !data) return fail('Could not publish product', error || new Error('Product was not saved.'));
    const product = mapProductFromDB(data);
    setProducts((prev) => [product, ...prev]);
    addNotification('New Drop Published!', `${product.title} is now active in the catalog.`, 'success');
    return product;
  };

  const updateProduct = async (productId: string, updates: Partial<Product>) => {
    const before = products.find((p) => p.id === productId);
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...updates } : p)));
    if (!isSupabaseConfigured) return;

    const payload = mapProductToDB(updates);
    delete payload.id;
    delete payload.brand_id;
    if (!isAdmin) delete payload.featured;
    if (Object.keys(payload).length === 0) return;

    const { data, error } = await supabase.from('products').update(payload).eq('id', productId).select().single();
    if (error || !data) {
      if (before) setProducts((prev) => prev.map((p) => (p.id === productId ? before : p)));
      fail('Could not save product', error || new Error('Nothing was saved.'));
    }
  };

  const deleteProduct = async (productId: string) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('products').delete().eq('id', productId).select();
      if (error || !data || data.length === 0) {
        fail('Could not delete product', error || new Error('The product was not deleted. You may not have permission.'));
      }
    }
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    addNotification('Product Removed', 'The item has been deleted from the catalog.', 'info');
  };

  // ----------------------------------------------------
  // ADMIN ACTIONS (the database only allows these for profiles.role = 'admin')
  // ----------------------------------------------------
  const toggleBrandFlag = async (brandId: string, key: 'verified' | 'featured' | 'suspended') => {
    const target = brands.find((b) => b.id === brandId);
    if (!target) return;
    await updateBrandProfile(brandId, { [key]: !target[key] } as Partial<Brand>);
  };
  const toggleBrandVerified = (brandId: string) => toggleBrandFlag(brandId, 'verified');
  const toggleBrandFeatured = (brandId: string) => toggleBrandFlag(brandId, 'featured');
  const toggleBrandSuspended = (brandId: string) => toggleBrandFlag(brandId, 'suspended');

  const toggleProductFeatured = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    await updateProduct(productId, { featured: !target.featured });
  };

  const adminCreateBrand = async (input: Partial<Brand> & { name: string }): Promise<Brand> => {
    const base = makeSlug(input.slug || input.name);
    if (!isSupabaseConfigured) {
      const demo = { ...(input as Brand), id: 'brand_' + Math.random().toString(36).substr(2, 9), slug: base, vendorId: null } as Brand;
      setBrands((prev) => [demo, ...prev]);
      return demo;
    }
    let row: any = null;
    let lastError: any = null;
    for (let attempt = 0; attempt < 3 && !row; attempt++) {
      const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
      const payload = mapBrandToDB({ email: '', phone: '', ...input, slug, vendorId: input.vendorId ?? null });
      if (!input.id) delete payload.id; // the admin form picks the id first so image uploads land in the brand's own folder
      const { data, error } = await supabase.from('brands').insert(payload).select().single();
      if (data) row = data;
      else {
        lastError = error;
        if (error?.code !== '23505') break;
      }
    }
    if (!row) return fail('Could not create brand', lastError || new Error('Brand was not created.'));
    const brand = mapBrandFromDB(row);
    setBrands((prev) => [brand, ...prev]);
    addNotification('Brand created', `${brand.name} is now on FITSz.`, 'success');
    return brand;
  };

  const adminDeleteBrand = async (brandId: string) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('brands').delete().eq('id', brandId).select();
      if (error || !data || data.length === 0) {
        fail('Could not delete brand', error || new Error('The brand was not deleted.'));
      }
    }
    setBrands((prev) => prev.filter((b) => b.id !== brandId));
    setProducts((prev) => prev.filter((p) => p.brandId !== brandId));
    addNotification('Brand deleted', 'The brand and its products were removed.', 'info');
  };

  // Give a brand to the person who owns it (they must already have an account), or set it back to "no owner yet".
  const adminAssignBrandOwner = async (brandId: string, ownerEmail: string | null) => {
    if (!isSupabaseConfigured) return;
    const brand = brands.find((b) => b.id === brandId);
    let newOwnerId: string | null = null;

    if (ownerEmail && ownerEmail.trim()) {
      const { data: prof, error } = await supabase
        .from('profiles')
        .select('id, email, brand_id')
        .eq('email', ownerEmail.trim().toLowerCase())
        .maybeSingle();
      if (error) fail('Could not look up that email', error);
      if (!prof) fail('No account found', new Error('Nobody has signed up with that email yet. Ask them to create an account first, then assign the brand.'));
      if (prof!.brand_id && prof!.brand_id !== brandId) {
        fail('Already owns a brand', new Error('That person already owns a different brand. Each account can own one brand.'));
      }
      newOwnerId = prof!.id;
    }

    const { data, error } = await supabase.from('brands').update({ vendor_id: newOwnerId }).eq('id', brandId).select().single();
    if (error || !data) fail('Could not change the owner', error || new Error('Nothing was saved.'));

    // previous owner no longer points at this brand
    if (brand?.vendorId && brand.vendorId !== newOwnerId) {
      await supabase.from('profiles').update({ brand_id: null }).eq('id', brand.vendorId);
    }
    setBrands((prev) => prev.map((b) => (b.id === brandId ? mapBrandFromDB(data) : b)));
    addNotification('Owner updated', newOwnerId ? 'The brand now belongs to that account.' : 'The brand has no owner now.', 'success');
  };

  const adminListProfiles = async (): Promise<UserProfile[]> => {
    if (!isSupabaseConfigured) return currentUser ? [currentUser] : [];
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) return fail('Could not load users', error);
    return (data || []).map(mapProfileFromDB);
  };

  const adminSetUserRole = async (userId: string, role: UserRole) => {
    if (!isSupabaseConfigured) return;
    const { data, error } = await supabase.from('profiles').update({ role }).eq('id', userId).select().single();
    if (error || !data) fail('Could not change role', error || new Error('Nothing was saved.'));
    addNotification('Role updated', `Account is now ${role}.`, 'success');
  };

  // ----------------------------------------------------
  // ORDERS & MESSAGING
  // ----------------------------------------------------
  const createOrderOrInquiry = async (
    data: Omit<OrderOrInquiry, 'id' | 'referenceCode' | 'created_at' | 'updated_at' | 'messages'>,
    initialMessage?: string,
    opts?: { silent?: boolean }
  ): Promise<OrderOrInquiry> => {
    // silent = used by the bag checkout, which shows one summary instead of a toast and confetti per piece
    const silent = !!opts?.silent;
    const bail = (title: string, err: any): never => {
      if (silent) throw new Error(describeError(err));
      return fail(title, err);
    };
    const referenceCode = `FITZ-NG-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    const sentTitle = data.type === 'order' ? 'Order Request Dispatched! 🛍️' : 'Inquiry Sent to Brand! 💬';

    if (!isSupabaseConfigured) {
      const orderId = 'ord_' + Math.random().toString(36).substr(2, 8);
      const demo: OrderOrInquiry = {
        ...data,
        id: orderId,
        referenceCode,
        messages: initialMessage
          ? [{ id: 'msg_' + Math.random().toString(36).substr(2, 8), orderId, senderId: data.buyerId, senderName: data.buyerName, senderRole: 'buyer', content: initialMessage, timestamp: new Date().toISOString() }]
          : [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setOrders((prev) => [demo, ...prev]);
      if (!silent) {
        addNotification(sentTitle, `Reference: ${referenceCode} sent to ${data.brandName}'s inbox.`, 'order');
        triggerConfetti();
      }
      return demo;
    }

    if (!currentUser) {
      return bail('Sign in first', new Error('Please sign in to send your order or message.'));
    }

    // The database re-checks price, brand and buyer from the product itself, so nothing here can be tampered with.
    const orderPayload = mapOrderToDB({ ...data, buyerId: currentUser.id, referenceCode });
    delete orderPayload.id;
    const { data: insertedOrder, error: orderError } = await supabase
      .from('orders_inquiries')
      .insert(orderPayload)
      .select()
      .single();
    if (orderError || !insertedOrder) {
      return bail('Could not send', orderError || new Error('Your request was not saved. Please try again.'));
    }

    const finalOrder = mapOrderFromDB(insertedOrder, []);
    if (initialMessage) {
      const msgPayload = mapMessageToDB({
        orderId: finalOrder.id,
        senderId: currentUser.id,
        senderName: data.buyerName,
        senderRole: 'buyer',
        content: initialMessage,
      });
      delete msgPayload.id;
      const { data: insertedMsg, error: msgError } = await supabase.from('order_messages').insert(msgPayload).select().single();
      if (insertedMsg) finalOrder.messages = [mapMessageFromDB(insertedMsg)];
      else console.warn('Order saved but first message failed:', msgError?.message);
    }
    setOrders((prev) => (prev.some((o) => o.id === finalOrder.id) ? prev : [finalOrder, ...prev]));
    if (!silent) {
      addNotification(sentTitle, `Reference: ${finalOrder.referenceCode} sent to ${finalOrder.brandName}'s inbox.`, 'order');
      triggerConfetti();
    }
    return finalOrder;
  };

  // Places one order per bag line (each goes to its own brand), removes the ones that went through,
  // and leaves any that failed in the bag so nothing is lost or doubled on retry.
  const checkoutCart = async (details: CartCheckoutDetails): Promise<CartCheckoutResult> => {
    const created: OrderOrInquiry[] = [];
    const failed: { item: CartItem; message: string }[] = [];

    if (isSupabaseConfigured && !currentUser) {
      return fail('Sign in first', new Error('Please sign in to place your order.'));
    }

    for (const item of cart) {
      const live = products.find((p) => p.id === item.product.id);
      const product = live || item.product;
      if (isSupabaseConfigured && dataReady && !live) {
        failed.push({ item, message: 'This piece is no longer available.' });
        continue;
      }
      if (product.stock_status === 'sold_out') {
        failed.push({ item, message: 'This piece is sold out.' });
        continue;
      }
      try {
        const order = await createOrderOrInquiry(
          {
            type: 'order',
            buyerId: currentUser?.id || 'demo',
            buyerName: details.buyerName,
            buyerEmail: details.buyerEmail,
            buyerPhone: details.buyerPhone,
            vendorId: null, // the database fills in the brand owner from the product
            brandId: product.brandId,
            brandName: product.brandName,
            productId: product.id,
            productTitle: product.title,
            productImage: product.images[0],
            productPrice: product.price,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor.name,
            quantity: item.quantity,
            totalAmount: product.price * item.quantity,
            deliveryState: details.deliveryState,
            deliveryAddress: details.deliveryAddress,
            paymentMethod: details.paymentMethod,
            status: 'pending',
            notes: details.notes || undefined,
          },
          `Hello ${product.brandName}! I have ordered ${item.quantity}x ${product.title} in Size ${item.selectedSize} (${item.selectedColor.name}) as part of a bag with pieces from other brands. Delivery to ${details.deliveryState}. Looking forward to dispatch confirmation!`,
          { silent: true }
        );
        created.push(order);
        setCart((prev) => prev.filter((c) => c.id !== item.id));
      } catch (err: any) {
        failed.push({ item, message: err?.message || 'Could not send this order.' });
      }
    }

    if (created.length > 0) {
      const brandCount = new Set(created.map((o) => o.brandId)).size;
      addNotification(
        'Orders Dispatched! 🛍️',
        `${created.length} piece${created.length === 1 ? '' : 's'} sent to ${brandCount} brand${brandCount === 1 ? '' : 's'}.`,
        'order'
      );
      triggerConfetti();
    }
    if (failed.length > 0) {
      addNotification('Some pieces were not ordered', `${failed.length} piece${failed.length === 1 ? '' : 's'} stayed in your bag. Open it to see why.`, 'error');
    }
    return { created, failed };
  };

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const before = orders.find((o) => o.id === orderId);
    const stamp = new Date().toISOString();
    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus, updated_at: stamp } : ord)));
    setActiveOrderThread((prev) => (prev && prev.id === orderId ? { ...prev, status: newStatus, updated_at: stamp } : prev));

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('orders_inquiries').update({ status: newStatus }).eq('id', orderId).select().single();
      if (error || !data) {
        if (before) {
          setOrders((prev) => prev.map((ord) => (ord.id === orderId ? before : ord)));
          setActiveOrderThread((prev) => (prev && prev.id === orderId ? { ...prev, status: before.status, updated_at: before.updated_at } : prev));
        }
        fail('Could not update the order', error || new Error('The status was not changed.'));
      }
    }
    addNotification('Order Status Updated', `Order marked as ${newStatus.toUpperCase().replace('_', ' ')}`, 'info');
  };

  const sendOrderMessage = async (orderId: string, content: string) => {
    const text = content.trim();
    if (!text) return;

    const senderRole = currentRole;
    const senderName = currentUser?.fullName || (senderRole === 'vendor' ? 'Brand Studio' : 'Shopper');

    if (!isSupabaseConfigured || !currentUser) {
      if (isSupabaseConfigured) fail('Sign in first', new Error('Please sign in to send a message.'));
      const demoMsg: OrderMessage = { id: 'msg_' + Math.random().toString(36).substr(2, 8), orderId, senderId: 'demo', senderName, senderRole, content: text, timestamp: new Date().toISOString() };
      setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, messages: [...(ord.messages || []), demoMsg] } : ord)));
      setActiveOrderThread((prev) => (prev && prev.id === orderId ? { ...prev, messages: [...prev.messages, demoMsg] } : prev));
      return;
    }

    const payload = mapMessageToDB({ orderId, senderId: currentUser.id, senderName, senderRole, content: text });
    delete payload.id;
    const { data, error } = await supabase.from('order_messages').insert(payload).select().single();
    if (error || !data) {
      fail('Message not sent', error || new Error('Your message was not delivered. Please try again.'));
    }
    const msg = mapMessageFromDB(data);
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId && !ord.messages.some((m) => m.id === msg.id)
          ? { ...ord, messages: [...ord.messages, msg], updated_at: msg.timestamp }
          : ord
      )
    );
    setActiveOrderThread((prev) =>
      prev && prev.id === orderId && !prev.messages.some((m) => m.id === msg.id) ? { ...prev, messages: [...prev.messages, msg] } : prev
    );
  };

  // ----------------------------------------------------
  // FILTERING & SEARCH
  // ----------------------------------------------------
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const filteredProducts = (products || []).filter((item) => {
    if (!item) return false;

    // Search filter
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      const matchTitle = (item.title || '').toLowerCase().includes(q);
      const matchBrand = (item.brandName || '').toLowerCase().includes(q);
      const matchCategory = (item.category || '').toLowerCase().includes(q);
      const matchTags = (item.tags || []).some((t) => (t || '').toLowerCase().includes(q));
      if (!matchTitle && !matchBrand && !matchCategory && !matchTags) return false;
    }

    // Category filter
    if (filters?.categories && filters.categories.length > 0) {
      if (!filters.categories.includes(item.category)) return false;
    }

    // Size filter
    if (filters?.sizes && filters.sizes.length > 0) {
      const hasSize = (item.sizes || []).some((s) => filters.sizes.includes(s));
      if (!hasSize) return false;
    }

    // Color filter
    if (filters?.colors && filters.colors.length > 0) {
      const hasColor = (item.colors || []).some((c) =>
        filters.colors.some((fc) => c?.name?.toLowerCase().includes(fc.toLowerCase()))
      );
      if (!hasColor) return false;
    }

    // Brand filter
    if (filters?.brandIds && filters.brandIds.length > 0) {
      if (!filters.brandIds.includes(item.brandId)) return false;
    }

    // Stock status filter
    if (filters?.stockStatus && filters.stockStatus.length > 0) {
      if (!filters.stockStatus.includes(item.stock_status)) return false;
    }

    // Price range
    const minP = typeof filters?.minPrice === 'number' ? filters.minPrice : 0;
    const maxP = typeof filters?.maxPrice === 'number' ? filters.maxPrice : 200000;
    if (item.price < minP || item.price > maxP) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    const sortBy = filters?.sortBy || 'newest';
    if (sortBy === 'price_low') return (a.price || 0) - (b.price || 0);
    if (sortBy === 'price_high') return (b.price || 0) - (a.price || 0);
    if (sortBy === 'popular') return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });

  // ----------------------------------------------------
  // CART & WISHLIST
  // ----------------------------------------------------
  const addToCart = (product: Product, size: string, color: { name: string; hex: string }, quantity = 1) => {
    const cartItemId = `${product.id}-${size}-${color.name}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { id: cartItemId, product, selectedSize: size, selectedColor: color, quantity }];
    });
    setIsCartOpen(true);
    addNotification('Added to Bag', `${product.title} (${size}) from ${product.brandName} added.`, 'success');
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        addNotification('Saved Items', 'Item removed from your wishlist.', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        addNotification('Saved Items', 'Item added to your wishlist!', 'success');
        return [...prev, productId];
      }
    });
  };

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        currentRole,
        switchRole,
        logout,
        loginWithGoogle,
        signUpWithGoogle,
        loginWithEmail,
        signUpWithEmail,
        authModalMode,
        setAuthModalMode,
        authModalPrompt,
        openAuthModal,
        brands,
        activeVendorBrand,
        updateBrandProfile,
        createBrandOnboarding,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        filters,
        setFilters,
        resetFilters,
        filteredProducts,
        selectedProduct,
        setSelectedProduct,
        selectedBrand,
        setSelectedBrand,
        isCartOpen,
        setIsCartOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isOrderModalOpen,
        setIsOrderModalOpen,
        isInquiryModalOpen,
        setIsInquiryModalOpen,
        isSupabaseModalOpen,
        setIsSupabaseModalOpen,
        activeView,
        setActiveView,
        authLoading,
        dataReady,
        dataError,
        refreshData,
        isAdmin,
        toggleBrandVerified,
        toggleBrandFeatured,
        toggleBrandSuspended,
        toggleProductFeatured,
        adminCreateBrand,
        adminDeleteBrand,
        adminAssignBrandOwner,
        adminListProfiles,
        adminSetUserRole,
        orders,
        createOrderOrInquiry,
        checkoutCart,
        updateOrderStatus,
        sendOrderMessage,
        activeOrderThread,
        setActiveOrderThread,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        wishlist,
        toggleWishlist,
        notifications,
        dismissNotification,
        triggerConfetti,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
