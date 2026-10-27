-- ============================================================================
-- FITSZ  -  SECURITY HARDENING + ADMIN-READY UPGRADE
-- Run ONCE in Supabase -> SQL Editor, AFTER the original schema.
-- Safe to run again: every statement is idempotent.
--
-- What this fixes
--   1. Nobody can make themselves admin (signup metadata and profile edits)
--   2. Brand owners cannot self-verify / self-feature / self-unsuspend
--   3. Orders are validated by the database (price, brand, vendor, buyer),
--      anonymous order spam is blocked, reference codes can no longer collide
--   4. Buyer/vendor can only change what they should on an order
--   5. Profiles (emails, phones) are private - own row + admin only
--   6. Admin can create brands that have no owner yet ("unclaimed" brands),
--      then hand them to the real owner later; order history follows
--   7. Deleting a product or user no longer wipes order history
--   8. Image storage bucket (brand-media) with per-brand upload rules
--   9. Explicit GRANTs so the API works whatever the "expose new tables" toggle was
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 0. HELPER FUNCTIONS
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.owns_brand(_brand_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.brands WHERE id = _brand_id AND vendor_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_order(_order_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.orders_inquiries o
    WHERE o.id = _order_id
      AND (o.buyer_id = auth.uid() OR o.vendor_id = auth.uid() OR public.owns_brand(o.brand_id))
  ) OR public.is_admin();
$$;

-- true only when the request comes through the public API (website / anon key).
-- SQL Editor, service role and our own SECURITY DEFINER code return false.
CREATE OR REPLACE FUNCTION public.is_api_client()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT current_user IN ('anon', 'authenticated');
$$;


-- ---------------------------------------------------------------------------
-- 1. SCHEMA CHANGES
-- ---------------------------------------------------------------------------
-- Brands can exist before their owner signs up (admin creates them)
ALTER TABLE public.brands ALTER COLUMN vendor_id DROP NOT NULL;
ALTER TABLE public.brands DROP CONSTRAINT IF EXISTS brands_vendor_id_fkey;
ALTER TABLE public.brands ADD CONSTRAINT brands_vendor_id_fkey
  FOREIGN KEY (vendor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Orders keep their history if a vendor account or a product is deleted
ALTER TABLE public.orders_inquiries ALTER COLUMN vendor_id DROP NOT NULL;
ALTER TABLE public.orders_inquiries DROP CONSTRAINT IF EXISTS orders_inquiries_vendor_id_fkey;
ALTER TABLE public.orders_inquiries ADD CONSTRAINT orders_inquiries_vendor_id_fkey
  FOREIGN KEY (vendor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.orders_inquiries ALTER COLUMN product_id DROP NOT NULL;
ALTER TABLE public.orders_inquiries DROP CONSTRAINT IF EXISTS orders_inquiries_product_id_fkey;
ALTER TABLE public.orders_inquiries ADD CONSTRAINT orders_inquiries_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;

-- One brand per owner (admin-created unclaimed brands have vendor_id NULL and are exempt)
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uniq_brand_per_vendor
    ON public.brands(vendor_id) WHERE vendor_id IS NOT NULL;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped one-brand-per-owner index (duplicates already exist): %', SQLERRM;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_brand ON public.orders_inquiries(brand_id);

-- Sanity limits (NOT VALID = only checked for new/changed rows)
DO $$ BEGIN
  ALTER TABLE public.order_messages ADD CONSTRAINT order_messages_content_len
    CHECK (char_length(content) BETWEEN 1 AND 4000) NOT VALID;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE public.orders_inquiries ADD CONSTRAINT orders_quantity_range
    CHECK (quantity BETWEEN 1 AND 50) NOT VALID;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE public.products ADD CONSTRAINT products_price_nonneg
    CHECK (price >= 0) NOT VALID;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- ---------------------------------------------------------------------------
-- 2. SIGNUP TRIGGER  -  a signup can ask to be a vendor, never an admin
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, phone, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    CASE WHEN NEW.raw_user_meta_data->>'role' = 'vendor'
         THEN 'vendor'::user_role ELSE 'buyer'::user_role END,
    NEW.raw_user_meta_data->>'phone',
    COALESCE(
      NEW.raw_user_meta_data->>'avatar_url',
      'https://api.dicebear.com/7.x/initials/svg?seed=' || encode(convert_to(NEW.email, 'UTF8'), 'hex')
    )
  )
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ---------------------------------------------------------------------------
-- 3. PROFILES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Profiles are readable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Read own profile or admin" ON public.profiles;
CREATE POLICY "Read own profile or admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE OR REPLACE FUNCTION public.guard_profile_write()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT public.is_api_client() OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.role := CASE WHEN NEW.role = 'vendor' THEN 'vendor'::user_role ELSE 'buyer'::user_role END;
    NEW.brand_id := NULL;
  ELSE
    NEW.id := OLD.id;
    NEW.email := OLD.email;
    -- the only self-service role change: shopper -> brand owner. Never admin.
    IF NEW.role IS DISTINCT FROM OLD.role
       AND NOT (OLD.role = 'buyer' AND NEW.role = 'vendor') THEN
      NEW.role := OLD.role;
    END IF;
    -- brand_id may only point at a brand you own
    IF NEW.brand_id IS DISTINCT FROM OLD.brand_id
       AND (NEW.brand_id IS NULL OR NOT public.owns_brand(NEW.brand_id)) THEN
      NEW.brand_id := OLD.brand_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile ON public.profiles;
CREATE TRIGGER trg_guard_profile
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_write();


-- ---------------------------------------------------------------------------
-- 4. BRANDS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Vendors can insert own brand" ON public.brands;
CREATE POLICY "Vendors can insert own brand"
  ON public.brands FOR INSERT
  WITH CHECK (auth.uid() = vendor_id OR public.is_admin());

DROP POLICY IF EXISTS "Vendors can update own brand" ON public.brands;
CREATE POLICY "Vendors can update own brand"
  ON public.brands FOR UPDATE
  USING (auth.uid() = vendor_id OR public.is_admin())
  WITH CHECK (auth.uid() = vendor_id OR public.is_admin());

-- deleting a brand cascades to products + order history, so admin only
DROP POLICY IF EXISTS "Vendors can delete own brand" ON public.brands;
DROP POLICY IF EXISTS "Admins can delete brands" ON public.brands;
CREATE POLICY "Admins can delete brands"
  ON public.brands FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.guard_brand_write()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT public.is_api_client() OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.vendor_id   := auth.uid();
    NEW.verified    := false;
    NEW.featured    := false;
    NEW.suspended   := false;
    NEW.tier        := 'upcoming';
    NEW.rating      := 5.00;
    NEW.total_sales := 0;
  ELSE
    NEW.vendor_id   := OLD.vendor_id;
    NEW.verified    := OLD.verified;
    NEW.featured    := OLD.featured;
    NEW.suspended   := OLD.suspended;
    NEW.tier        := OLD.tier;
    NEW.rating      := OLD.rating;
    NEW.total_sales := OLD.total_sales;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_brand ON public.brands;
CREATE TRIGGER trg_guard_brand
  BEFORE INSERT OR UPDATE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.guard_brand_write();

-- brand renamed -> keep products' brand_name in step
CREATE OR REPLACE FUNCTION public.sync_brand_name()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.products SET brand_name = NEW.name WHERE brand_id = NEW.id;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_sync_brand_name ON public.brands;
CREATE TRIGGER trg_sync_brand_name
  AFTER UPDATE OF name ON public.brands
  FOR EACH ROW WHEN (OLD.name IS DISTINCT FROM NEW.name)
  EXECUTE FUNCTION public.sync_brand_name();

-- admin hands an unclaimed brand to its real owner -> their past orders follow
CREATE OR REPLACE FUNCTION public.sync_brand_owner()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.orders_inquiries SET vendor_id = NEW.vendor_id WHERE brand_id = NEW.id;
  IF NEW.vendor_id IS NOT NULL THEN
    UPDATE public.profiles
       SET brand_id = NEW.id,
           role = CASE WHEN role = 'buyer' THEN 'vendor'::user_role ELSE role END
     WHERE id = NEW.vendor_id;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_sync_brand_owner ON public.brands;
CREATE TRIGGER trg_sync_brand_owner
  AFTER UPDATE OF vendor_id ON public.brands
  FOR EACH ROW WHEN (OLD.vendor_id IS DISTINCT FROM NEW.vendor_id)
  EXECUTE FUNCTION public.sync_brand_owner();


-- ---------------------------------------------------------------------------
-- 5. PRODUCTS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Vendors can insert products for own brand" ON public.products;
CREATE POLICY "Vendors can insert products for own brand"
  ON public.products FOR INSERT
  WITH CHECK (public.owns_brand(brand_id) OR public.is_admin());

DROP POLICY IF EXISTS "Vendors can update products for own brand" ON public.products;
CREATE POLICY "Vendors can update products for own brand"
  ON public.products FOR UPDATE
  USING (public.owns_brand(brand_id) OR public.is_admin())
  WITH CHECK (public.owns_brand(brand_id) OR public.is_admin());

DROP POLICY IF EXISTS "Vendors can delete products for own brand" ON public.products;
CREATE POLICY "Vendors can delete products for own brand"
  ON public.products FOR DELETE
  USING (public.owns_brand(brand_id) OR public.is_admin());

CREATE OR REPLACE FUNCTION public.guard_product_write()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE _name text;
BEGIN
  SELECT name INTO _name FROM public.brands WHERE id = NEW.brand_id;
  IF FOUND THEN NEW.brand_name := _name; END IF;

  IF NOT public.is_api_client() OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.featured := false;
  ELSE
    NEW.brand_id := OLD.brand_id;
    NEW.featured := OLD.featured;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_product ON public.products;
CREATE TRIGGER trg_guard_product
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.guard_product_write();


-- ---------------------------------------------------------------------------
-- 6. ORDERS & INQUIRIES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Orders read by buyer, vendor, or admin" ON public.orders_inquiries;
CREATE POLICY "Orders read by buyer, vendor, or admin"
  ON public.orders_inquiries FOR SELECT
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = vendor_id
    OR public.owns_brand(brand_id)
    OR public.is_admin()
  );

-- signed-in shoppers only (the old policy also let anonymous visitors insert)
DROP POLICY IF EXISTS "Buyers can insert orders" ON public.orders_inquiries;
CREATE POLICY "Buyers can insert orders"
  ON public.orders_inquiries FOR INSERT
  WITH CHECK (auth.uid() = buyer_id OR public.is_admin());

DROP POLICY IF EXISTS "Buyer, vendor or admin can update order" ON public.orders_inquiries;
CREATE POLICY "Buyer, vendor or admin can update order"
  ON public.orders_inquiries FOR UPDATE
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = vendor_id
    OR public.owns_brand(brand_id)
    OR public.is_admin()
  )
  WITH CHECK (
    auth.uid() = buyer_id
    OR auth.uid() = vendor_id
    OR public.owns_brand(brand_id)
    OR public.is_admin()
  );

CREATE OR REPLACE FUNCTION public.guard_order_insert()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p public.products%ROWTYPE;
        b public.brands%ROWTYPE;
BEGIN
  -- collision-proof reference code, always generated by the database
  NEW.reference_code := 'FITZ-NG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  IF NOT public.is_api_client() OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please sign in to place an order or send an inquiry.';
  END IF;

  SELECT * INTO p FROM public.products WHERE id = NEW.product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This product is not available.';
  END IF;
  SELECT * INTO b FROM public.brands WHERE id = p.brand_id;

  NEW.buyer_id      := auth.uid();
  NEW.brand_id      := p.brand_id;
  NEW.brand_name    := b.name;
  NEW.vendor_id     := b.vendor_id;
  NEW.product_title := p.title;
  NEW.product_image := COALESCE(p.images[1], NEW.product_image, '');
  NEW.product_price := p.price;
  NEW.quantity      := LEAST(GREATEST(COALESCE(NEW.quantity, 1), 1), 50);
  NEW.total_amount  := p.price * NEW.quantity;
  NEW.status        := CASE WHEN NEW.type = 'inquiry'
                            THEN 'inquiry'::order_status ELSE 'pending'::order_status END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_order_insert ON public.orders_inquiries;
CREATE TRIGGER trg_guard_order_insert
  BEFORE INSERT ON public.orders_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.guard_order_insert();

CREATE OR REPLACE FUNCTION public.guard_order_update()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE _status order_status := NEW.status;
        _notes  text := NEW.notes;
        _is_vendor boolean;
BEGIN
  IF NOT public.is_api_client() OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  _is_vendor := (OLD.vendor_id = auth.uid()) OR public.owns_brand(OLD.brand_id);

  -- freeze every column except status + notes
  NEW := OLD;
  NEW.status := _status;
  NEW.notes := _notes;
  NEW.updated_at := now();

  -- a shopper may only cancel; the brand may move the order along
  IF NOT _is_vendor AND NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'cancelled' THEN
    NEW.status := OLD.status;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_order_update ON public.orders_inquiries;
CREATE TRIGGER trg_guard_order_update
  BEFORE UPDATE ON public.orders_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.guard_order_update();


-- ---------------------------------------------------------------------------
-- 7. ORDER MESSAGES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Messages viewable by order participants or admin" ON public.order_messages;
CREATE POLICY "Messages viewable by order participants or admin"
  ON public.order_messages FOR SELECT
  USING (public.can_access_order(order_id));

DROP POLICY IF EXISTS "Messages insertable by order participants or admin" ON public.order_messages;
CREATE POLICY "Messages insertable by order participants or admin"
  ON public.order_messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id AND public.can_access_order(order_id));

DROP POLICY IF EXISTS "Admins can delete messages" ON public.order_messages;
CREATE POLICY "Admins can delete messages"
  ON public.order_messages FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.guard_message_insert()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE _buyer uuid;
        _name text;
BEGIN
  IF NOT public.is_api_client() THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please sign in to send a message.';
  END IF;

  SELECT buyer_id INTO _buyer FROM public.orders_inquiries WHERE id = NEW.order_id;
  SELECT full_name INTO _name FROM public.profiles WHERE id = auth.uid();

  NEW.sender_id   := auth.uid();
  NEW.sender_name := COALESCE(_name, 'Member');
  NEW.sender_role := CASE
    WHEN public.is_admin()   THEN 'admin'::user_role
    WHEN _buyer = auth.uid() THEN 'buyer'::user_role
    ELSE 'vendor'::user_role END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_message_insert ON public.order_messages;
CREATE TRIGGER trg_guard_message_insert
  BEFORE INSERT ON public.order_messages
  FOR EACH ROW EXECUTE FUNCTION public.guard_message_insert();

-- a new message bumps the order's "last activity" time
CREATE OR REPLACE FUNCTION public.touch_order_on_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.orders_inquiries SET updated_at = now() WHERE id = NEW.order_id;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_touch_order_on_message ON public.order_messages;
CREATE TRIGGER trg_touch_order_on_message
  AFTER INSERT ON public.order_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_order_on_message();


-- ---------------------------------------------------------------------------
-- 8. IMAGE STORAGE  (logos, banners, studio photos, product photos)
--    Files must be uploaded to   <brand-id>/<anything>.jpg   in bucket brand-media
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('brand-media', 'brand-media', true, 5242880,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE
  SET public = true,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE OR REPLACE FUNCTION public.can_manage_brand_folder(object_name text)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, storage AS $$
DECLARE folder text;
BEGIN
  IF public.is_admin() THEN RETURN true; END IF;
  folder := (storage.foldername(object_name))[1];
  IF folder IS NULL
     OR folder !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN false;
  END IF;
  RETURN public.owns_brand(folder::uuid);
END;
$$;

DROP POLICY IF EXISTS "brand-media public read" ON storage.objects;
CREATE POLICY "brand-media public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'brand-media');

DROP POLICY IF EXISTS "brand-media owner upload" ON storage.objects;
CREATE POLICY "brand-media owner upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'brand-media' AND public.can_manage_brand_folder(name));

DROP POLICY IF EXISTS "brand-media owner update" ON storage.objects;
CREATE POLICY "brand-media owner update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'brand-media' AND public.can_manage_brand_folder(name))
  WITH CHECK (bucket_id = 'brand-media' AND public.can_manage_brand_folder(name));

DROP POLICY IF EXISTS "brand-media owner delete" ON storage.objects;
CREATE POLICY "brand-media owner delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'brand-media' AND public.can_manage_brand_folder(name));


-- ---------------------------------------------------------------------------
-- 9. GRANTS  (RLS above still decides which rows each person can touch)
-- ---------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON public.profiles, public.orders_inquiries, public.order_messages FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.brands, public.products FROM anon;

GRANT SELECT ON public.brands, public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.brands, public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders_inquiries TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.order_messages TO authenticated;


-- ============================================================================
-- STEP 2 (run separately, ONCE): make YOURSELF the admin.
-- 1) Sign up on your website with the email you want to use as owner.
-- 2) Replace the email below, then run just this one statement.
-- ============================================================================
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'YOUR-LOGIN-EMAIL@example.com';
