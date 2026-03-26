-- =====================================================================
-- DzFroid E-Commerce - Complete Supabase Schema
-- Run this in: https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc/sql/new
-- =====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================
-- DROP EXISTING POLICIES (clean slate)
-- =====================
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "admin_all_profiles" ON public.profiles;
DROP POLICY IF EXISTS "service_role_all" ON public.profiles;

DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;

DROP POLICY IF EXISTS "products_public_read" ON public.products;
DROP POLICY IF EXISTS "products_admin_write" ON public.products;

DROP POLICY IF EXISTS "orders_insert_anon" ON public.orders;
DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
DROP POLICY IF EXISTS "orders_admin_all" ON public.orders;

DROP POLICY IF EXISTS "order_items_insert_anon" ON public.order_items;
DROP POLICY IF EXISTS "order_items_select_own" ON public.order_items;
DROP POLICY IF EXISTS "order_items_admin_all" ON public.order_items;

DROP POLICY IF EXISTS "contacts_insert_all" ON public.contacts;
DROP POLICY IF EXISTS "contacts_admin_all" ON public.contacts;

-- =====================
-- PROFILES TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  wilaya TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- FIXED: No recursion - use auth.uid() directly
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Admin check using a security definer function (avoids recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE POLICY "admin_all_profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- =====================
-- CATEGORIES TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT,
  name_fr TEXT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  description_fr TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.is_admin());

-- =====================
-- PRODUCTS TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  name_fr TEXT,
  description TEXT,
  description_fr TEXT,
  price NUMERIC NOT NULL CHECK (price >= 0),
  original_price NUMERIC,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  images TEXT[] DEFAULT '{}',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured BOOLEAN DEFAULT false,
  is_new BOOLEAN DEFAULT false,
  is_on_sale BOOLEAN DEFAULT false,
  sku TEXT,
  brand TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (true);

CREATE POLICY "products_admin_write" ON public.products
  FOR ALL USING (public.is_admin());

-- =====================
-- ORDERS TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  total NUMERIC NOT NULL CHECK (total >= 0),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  customer_wilaya TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "orders_insert_anon" ON public.orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "orders_admin_all" ON public.orders
  FOR ALL USING (public.is_admin());

-- =====================
-- ORDER ITEMS TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price NUMERIC NOT NULL CHECK (price >= 0),
  product_name TEXT NOT NULL,
  product_image TEXT
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "order_items_insert_anon" ON public.order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE id = order_id AND (user_id = auth.uid() OR user_id IS NULL)
    )
  );

CREATE POLICY "order_items_admin_all" ON public.order_items
  FOR ALL USING (public.is_admin());

-- =====================
-- CONTACTS TABLE
-- =====================
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contacts_insert_all" ON public.contacts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "contacts_admin_all" ON public.contacts
  FOR ALL USING (public.is_admin());

-- =====================
-- TRIGGER: Auto-create profile on signup
-- =====================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'phone',
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- =====================
-- SEED DATA - Categories
-- =====================
INSERT INTO public.categories (name, name_ar, name_fr, slug, description, description_fr) VALUES
  ('Climatisation', 'تكييف الهواء', 'Climatisation', 'climatisation', 'قطع غيار التكييف والتبريد', 'Pièces détachées pour la climatisation et la réfrigération'),
  ('Réfrigérateur', 'الثلاجات', 'Réfrigérateur', 'refrigerateur', 'قطع غيار الثلاجات والمجمدات', 'Pièces détachées pour réfrigérateurs et congélateurs'),
  ('Machines à Laver', 'آلات الغسيل', 'Machines à Laver', 'machines-a-laver', 'قطع غيار غسالات الملابس', 'Pièces détachées pour machines à laver'),
  ('Outillage', 'الأدوات', 'Outillage', 'outillage', 'أدوات التقنيين المحترفين', 'Outils pour techniciens professionnels'),
  ('Clim Auto', 'تكييف السيارات', 'Climatisation Auto', 'clim-auto', 'قطع غيار تكييف السيارات', 'Pièces pour climatisation automobile'),
  ('Chauffe-bain', 'سخان الماء', 'Chauffe-bain', 'chauffe-bain', 'قطع غيار سخانات الماء', 'Pièces détachées pour chauffe-eau'),
  ('Pièces Conti', 'قطع كونتي', 'Pièces Conti', 'pieces-conti', 'قطع الغيار ماركة كونتي', 'Pièces de rechange marque Conti'),
  ('Pétrin-Batteur', 'عجانات وخلاطات', 'Pétrin-Batteur', 'petrin-batteur', 'قطع غيار العجانات والخلاطات', 'Pièces détachées pour pétrins et batteurs')
ON CONFLICT (slug) DO UPDATE SET
  name_fr = EXCLUDED.name_fr,
  description_fr = EXCLUDED.description_fr;

-- =====================
-- SEED DATA - Sample Products
-- =====================
INSERT INTO public.products (name, name_fr, description, description_fr, price, original_price, category_id, stock, featured, is_new, brand, tags)
SELECT
  'POMPE A VIDE ET SOUFLAGE ZKBL-3.8L',
  'Pompe à vide et soufflage ZKBL-3.8L',
  'مضخة تفريغ وضخ الهواء للتكييف - سعة 3.8 لتر',
  'Pompe à vide et à gonfler pour climatisation - capacité 3,8 litres',
  8500,
  9500,
  id,
  25,
  true,
  true,
  'ZKBL',
  ARRAY['مضخة', 'تفريغ', 'تكييف']
FROM public.categories WHERE slug = 'outillage'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, name_fr, description, description_fr, price, original_price, category_id, stock, featured, is_new, brand, tags)
SELECT
  'EMTOP Infrared Thermometer',
  'Thermomètre infrarouge EMTOP',
  'ميزان حرارة بالأشعة تحت الحمراء للمهنيين',
  'Thermomètre infrarouge professionnel pour mesure sans contact',
  4500,
  NULL,
  id,
  15,
  true,
  false,
  'EMTOP',
  ARRAY['ميزان حرارة', 'أشعة', 'قياس']
FROM public.categories WHERE slug = 'outillage'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, name_fr, description, description_fr, price, original_price, category_id, stock, featured, is_on_sale, brand, tags)
SELECT
  'RELAIS INVERTER 12V – 220V',
  'Relais inverseur 12V – 220V',
  'ريلاي إنفيرتر تحويل 12 فولت إلى 220 فولت لتكييف الهواء',
  'Relais inverseur pour conversion 12V vers 220V pour climatisation',
  1200,
  1800,
  id,
  30,
  false,
  true,
  NULL,
  ARRAY['ريلاي', 'انفيرتر', 'تكييف']
FROM public.categories WHERE slug = 'climatisation'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, name_fr, description, description_fr, price, category_id, stock, featured, is_new, brand, tags)
SELECT
  'THERMOCOUPLE ENERGICAL',
  'Thermocouple ENERGICAL',
  'ترموكابل للسخان المائي ماركة إنيرجيكال',
  'Thermocouple pour chauffe-eau marque ENERGICAL',
  650,
  id,
  50,
  false,
  false,
  'ENERGICAL',
  ARRAY['ترموكابل', 'سخان', 'قطع غيار']
FROM public.categories WHERE slug = 'chauffe-bain'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, name_fr, description, description_fr, price, category_id, stock, brand, tags)
SELECT
  'TUYAU D''ALIMENTATION 1.5M M/LAVER',
  'Tuyau d''alimentation 1.5M machine à laver',
  'خرطوم تغذية للغسالة بطول 1.5 متر',
  'Tuyau d''alimentation pour machine à laver de 1,5 mètre',
  450,
  id,
  100,
  NULL,
  ARRAY['خرطوم', 'غسالة', 'تغذية']
FROM public.categories WHERE slug = 'machines-a-laver'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, name_fr, description, description_fr, price, original_price, category_id, stock, featured, is_new, brand, tags)
SELECT
  'Air Fryer 6L ENERGICAL',
  'Friteuse à air 6L ENERGICAL',
  'قلاية هوائية 6 لتر ماركة إنيرجيكال',
  'Friteuse à air chaud 6 litres marque ENERGICAL',
  12500,
  14000,
  id,
  10,
  true,
  true,
  'ENERGICAL',
  ARRAY['قلاية هوائية', 'طبخ', 'كهربائي']
FROM public.categories WHERE slug = 'climatisation'
ON CONFLICT DO NOTHING;
