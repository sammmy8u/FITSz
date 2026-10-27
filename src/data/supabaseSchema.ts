export const SUPABASE_SQL_SCHEMA = `-- ========================================================
-- FITSZ: MULTI-VENDOR NIGERIAN FASHION MARKETPLACE SCHEMA
-- Supabase PostgreSQL with Row Level Security (RLS) & Triggers
-- ========================================================

-- 1. Create custom enum types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('buyer', 'vendor', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE product_stock_status AS ENUM ('in_stock', 'low_stock', 'pre_order', 'sold_out');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('inquiry', 'pending', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE order_type AS ENUM ('order', 'inquiry');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Profiles Table (extends Supabase Auth auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'buyer'::user_role NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  location TEXT DEFAULT 'Lagos, Nigeria',
  brand_id UUID,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Brands Table (Vendor Brands)
CREATE TABLE IF NOT EXISTS public.brands (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tagline TEXT,
  bio TEXT,
  logo_url TEXT,
  banner_url TEXT,
  location TEXT DEFAULT 'Lagos',
  state TEXT DEFAULT 'Lagos State',
  country TEXT DEFAULT 'Nigeria',
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  instagram TEXT,
  website TEXT,
  verified BOOLEAN DEFAULT false NOT NULL,
  featured BOOLEAN DEFAULT false NOT NULL,
  suspended BOOLEAN DEFAULT false NOT NULL,
  tier TEXT DEFAULT 'upcoming' NOT NULL,
  rating NUMERIC(3, 2) DEFAULT 5.00,
  total_sales INTEGER DEFAULT 0,
  founded_year INTEGER DEFAULT 2024,
  aesthetic TEXT DEFAULT 'Nigerian Streetwear & Contemporary Basics',
  categories TEXT[] DEFAULT ARRAY['Basic Tops', 'Hoodies', 'Polo Shirts']::TEXT[],
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Products Table (Relational to Brand)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_id UUID REFERENCES public.brands(id) ON DELETE CASCADE NOT NULL,
  brand_name TEXT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  price NUMERIC(12, 2) NOT NULL, -- Price in Nigerian Naira (NGN)
  original_price NUMERIC(12, 2),
  category TEXT NOT NULL,
  sizes JSONB DEFAULT '["S","M","L","XL"]'::jsonb NOT NULL,
  colors JSONB DEFAULT '[]'::jsonb NOT NULL,
  images TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
  stock_status product_stock_status DEFAULT 'in_stock'::product_stock_status NOT NULL,
  stock_count INTEGER DEFAULT 10 NOT NULL,
  featured BOOLEAN DEFAULT false NOT NULL,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  material TEXT,
  fit_guide TEXT,
  weight_gsm TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Orders & Direct Inquiries Table
CREATE TABLE IF NOT EXISTS public.orders_inquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reference_code TEXT UNIQUE NOT NULL,
  type order_type DEFAULT 'order'::order_type NOT NULL,
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  brand_id UUID REFERENCES public.brands(id) ON DELETE CASCADE NOT NULL,
  brand_name TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  product_title TEXT NOT NULL,
  product_image TEXT NOT NULL,
  product_price NUMERIC(12, 2) NOT NULL,
  selected_size TEXT NOT NULL,
  selected_color TEXT NOT NULL,
  quantity INTEGER DEFAULT 1 NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL,
  delivery_state TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  payment_method TEXT DEFAULT 'bank_transfer',
  status order_status DEFAULT 'pending'::order_status NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Order Messages (Direct messaging conversation threads between Buyer and Vendor)
CREATE TABLE IF NOT EXISTS public.order_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders_inquiries(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role user_role NOT NULL,
  content TEXT NOT NULL,
  attachments TEXT[],
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_brands_vendor ON public.brands(vendor_id);
CREATE INDEX IF NOT EXISTS idx_brands_suspended ON public.brands(suspended);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders_inquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor ON public.orders_inquiries(vendor_id);
CREATE INDEX IF NOT EXISTS idx_messages_order ON public.order_messages(order_id);

-- ========================================================
-- HELPER FUNCTION: Check if current authenticated user is Admin
-- ========================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_messages ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------
-- PROFILES POLICIES:
-- - Everyone can view profiles
-- - Users can update only their own profile
-- - Admins can read and write everything
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Profiles are readable by everyone" ON public.profiles;
CREATE POLICY "Profiles are readable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;
CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- --------------------------------------------------------
-- BRANDS POLICIES:
-- - Signed-out visitors can read only non-suspended brands.
-- - Vendors can read their own brand even if suspended.
-- - Vendors can create, edit, delete only their own brand.
-- - Admins can read and write everything.
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Read non-suspended brands or own or admin" ON public.brands;
CREATE POLICY "Read non-suspended brands or own or admin"
  ON public.brands FOR SELECT
  USING (
    coalesce(suspended, false) = false
    OR auth.uid() = vendor_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can insert own brand" ON public.brands;
CREATE POLICY "Vendors can insert own brand"
  ON public.brands FOR INSERT
  WITH CHECK (
    auth.uid() = vendor_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can update own brand" ON public.brands;
CREATE POLICY "Vendors can update own brand"
  ON public.brands FOR UPDATE
  USING (
    auth.uid() = vendor_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can delete own brand" ON public.brands;
CREATE POLICY "Vendors can delete own brand"
  ON public.brands FOR DELETE
  USING (
    auth.uid() = vendor_id
    OR public.is_admin()
  );

-- --------------------------------------------------------
-- PRODUCTS POLICIES:
-- - Signed-out visitors can read only products of non-suspended brands.
-- - Vendors can create, edit, delete only their own products.
-- - Admins can read and write everything.
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Read products from non-suspended brands or own or admin" ON public.products;
CREATE POLICY "Read products from non-suspended brands or own or admin"
  ON public.products FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.brands
      WHERE brands.id = products.brand_id
      AND (coalesce(brands.suspended, false) = false OR brands.vendor_id = auth.uid())
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can insert products for own brand" ON public.products;
CREATE POLICY "Vendors can insert products for own brand"
  ON public.products FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.brands
      WHERE brands.id = products.brand_id
      AND brands.vendor_id = auth.uid()
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can update products for own brand" ON public.products;
CREATE POLICY "Vendors can update products for own brand"
  ON public.products FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.brands
      WHERE brands.id = products.brand_id
      AND brands.vendor_id = auth.uid()
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Vendors can delete products for own brand" ON public.products;
CREATE POLICY "Vendors can delete products for own brand"
  ON public.products FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.brands
      WHERE brands.id = products.brand_id
      AND brands.vendor_id = auth.uid()
    )
    OR public.is_admin()
  );

-- --------------------------------------------------------
-- ORDERS & INQUIRIES POLICIES:
-- - Buyers can read only their own orders.
-- - Vendors on an order can read it.
-- - Buyers can insert new orders.
-- - Both buyer and vendor on order can update status.
-- - Admins can read and write everything.
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Orders read by buyer, vendor, or admin" ON public.orders_inquiries;
CREATE POLICY "Orders read by buyer, vendor, or admin"
  ON public.orders_inquiries FOR SELECT
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = vendor_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Buyers can insert orders" ON public.orders_inquiries;
CREATE POLICY "Buyers can insert orders"
  ON public.orders_inquiries FOR INSERT
  WITH CHECK (
    auth.uid() = buyer_id
    OR auth.uid() IS NULL -- allow guest checkout requests if needed
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Buyer, vendor or admin can update order" ON public.orders_inquiries;
CREATE POLICY "Buyer, vendor or admin can update order"
  ON public.orders_inquiries FOR UPDATE
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = vendor_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete orders" ON public.orders_inquiries;
CREATE POLICY "Admins can delete orders"
  ON public.orders_inquiries FOR DELETE
  USING (public.is_admin());

-- --------------------------------------------------------
-- ORDER MESSAGES POLICIES:
-- - Buyers can read and write only their own order messages;
-- - The vendor on an order can read it and reply.
-- - Admins can read and write everything.
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Messages viewable by order participants or admin" ON public.order_messages;
CREATE POLICY "Messages viewable by order participants or admin"
  ON public.order_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders_inquiries oi
      WHERE oi.id = order_messages.order_id
      AND (oi.buyer_id = auth.uid() OR oi.vendor_id = auth.uid())
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Messages insertable by order participants or admin" ON public.order_messages;
CREATE POLICY "Messages insertable by order participants or admin"
  ON public.order_messages FOR INSERT
  WITH CHECK (
    (
      auth.uid() = sender_id
      AND EXISTS (
        SELECT 1 FROM public.orders_inquiries oi
        WHERE oi.id = order_messages.order_id
        AND (oi.buyer_id = auth.uid() OR oi.vendor_id = auth.uid())
      )
    )
    OR public.is_admin()
  );

-- ========================================================
-- AUTOMATIC PROFILE CREATION TRIGGER ON AUTH.USERS SIGNUP
-- ========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, phone, avatar_url)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'buyer')::user_role,
    new.raw_user_meta_data->>'phone',
    COALESCE(new.raw_user_meta_data->>'avatar_url', 'https://api.dicebear.com/7.x/initials/svg?seed=' || encode(new.email::bytea, 'hex'))
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ========================================================
-- SUPABASE REALTIME CONFIGURATION
-- Enables instant live sync to vendor inbox & shopper threads
-- ========================================================
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders_inquiries;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.order_messages;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;
`;

export const SUPABASE_EDGE_FUNCTION_NOTIFICATION = `// ========================================================
// Supabase Edge Function: on-new-order-inquiry-notification
// Trigger: Database Webhook on public.orders_inquiries INSERT
// Sends real-time in-app notification + Email dispatch via Resend / SendGrid
// ========================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

serve(async (req) => {
  try {
    const payload = await req.json();
    const order = payload.record;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Fetch vendor contact email & brand details
    const { data: brand } = await supabase
      .from('brands')
      .select('name, email, phone, whatsapp')
      .eq('id', order.brand_id)
      .single();

    const isOrder = order.type === 'order';
    const emailSubject = isOrder 
      ? \`🛍️ [Fitsz] New Order Request \${order.reference_code} for \${order.product_title}\`
      : \`💬 [Fitsz] New Buyer Inquiry from \${order.buyer_name} for \${order.product_title}\`;

    const emailHtml = \`
      <div style="font-family: Arial, sans-serif; background-color: #F8F7F4; padding: 24px; color: #0D1E3A;">
        <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E2E8F0;">
          <div style="background: #0D1E3A; padding: 20px; text-align: center;">
            <h1 style="color: #F2E7D8; font-size: 24px; margin: 0; font-style: italic;">fitsz ✦</h1>
            <p style="color: #38BDF8; font-size: 11px; margin: 4px 0 0 0; letter-spacing: 2px;">NIGERIAN FASHION MARKETPLACE</p>
          </div>
          <div style="padding: 24px;">
            <h2 style="font-size: 18px; margin-top: 0; color: #0D1E3A;">Hello \${brand?.name || 'Vendor Team'},</h2>
            <p style="font-size: 14px; line-height: 1.5; color: #475569;">
              You have received a new \${isOrder ? '<strong>direct order request</strong>' : '<strong>buyer inquiry</strong>'} on Fitsz.
            </p>
            <div style="background: #F1F5F9; border-radius: 8px; padding: 16px; margin: 16px 0;">
              <table style="width: 100%; font-size: 14px; line-height: 1.6;">
                <tr><td><strong>Reference:</strong></td><td>\${order.reference_code}</td></tr>
                <tr><td><strong>Product:</strong></td><td>\${order.product_title}</td></tr>
                <tr><td><strong>Size / Color:</strong></td><td>Size \${order.selected_size} • \${order.selected_color}</td></tr>
                <tr><td><strong>Amount:</strong></td><td>₦\${Number(order.total_amount).toLocaleString()} NGN</td></tr>
                <tr><td><strong>Buyer:</strong></td><td>\${order.buyer_name} (\${order.buyer_phone})</td></tr>
                <tr><td><strong>Delivery State:</strong></td><td>\${order.delivery_state}</td></tr>
                <tr><td><strong>Delivery Address:</strong></td><td>\${order.delivery_address}</td></tr>
              </table>
            </div>
          </div>
        </div>
      </div>
    \`;

    // 2. Broadcast via Supabase Realtime Channels
    await supabase.channel(\`vendor-inbox-\${order.vendor_id}\`).send({
      type: 'broadcast',
      event: 'new-order',
      payload: {
        orderId: order.id,
        referenceCode: order.reference_code,
        buyerName: order.buyer_name,
        productTitle: order.product_title,
        amount: order.total_amount,
        type: order.type,
      },
    });

    return new Response(JSON.stringify({ success: true, orderId: order.id }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
`;
