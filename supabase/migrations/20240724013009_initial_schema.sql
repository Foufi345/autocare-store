-- Enable the pgcrypto extension for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles Table
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('customer', 'admin', 'super_admin')),
  is_admin boolean GENERATED ALWAYS AS (role IN ('admin', 'super_admin')) STORED,
  created_at timestamptz DEFAULT now()
);

-- Helper Function to Check if User is Admin
CREATE OR REPLACE FUNCTION is_admin() 
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Categories Table
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  position int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 3. Products Table
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  compare_at_price numeric(10,2),
  sku text UNIQUE,
  make text,
  model text,
  year_from int,
  year_to int,
  stock_quantity int NOT NULL DEFAULT 0,
  rating numeric(2,1) DEFAULT 0,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Product Images Table
CREATE TABLE product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_text text,
  position int DEFAULT 0
);

-- 5. Orders Table
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  email text,
  phone text NOT NULL,
  address text,
  city text,
  subtotal numeric(10,2) NOT NULL,
  tax numeric(10,2) NOT NULL DEFAULT 0,
  discount numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  promo_code text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. Order Items Table
CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  quantity int NOT NULL,
  subtotal numeric(10,2) NOT NULL
);

-- 7. Service Packages Table
CREATE TABLE service_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  duration_minutes int,
  position int DEFAULT 0,
  is_active boolean DEFAULT true
);

-- 8. Bookings Table
CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_number text UNIQUE NOT NULL,
  service_package_id uuid REFERENCES service_packages(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  email text,
  phone text NOT NULL,
  vehicle_make text,
  vehicle_model text,
  vehicle_year int,
  license_plate text,
  preferred_date date NOT NULL,
  preferred_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 9. Promo Codes Table
CREATE TABLE promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage','fixed')),
  discount_value numeric(10,2) NOT NULL,
  min_order_amount numeric(10,2) DEFAULT 0,
  max_uses int,
  used_count int DEFAULT 0,
  valid_from timestamptz,
  valid_until timestamptz,
  is_active boolean DEFAULT true
);

-- 10. Site Settings Table
CREATE TABLE site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();


-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Grant schema + table access to Supabase roles
-- (Required BEFORE RLS policies are evaluated — without these GRANTs, all queries return "permission denied")
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE ON public.profiles TO authenticated;

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT SELECT ON public.service_packages TO anon, authenticated;
GRANT SELECT ON public.promo_codes TO authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated, anon;
GRANT SELECT, INSERT ON public.order_items TO authenticated, anon;
GRANT SELECT, INSERT ON public.bookings TO authenticated, anon;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- RLS Policies
-- Profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view and edit all profiles" ON profiles
  FOR ALL USING (is_admin());

-- Categories
CREATE POLICY "Public can view categories" ON categories
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL USING (is_admin());

-- Products
CREATE POLICY "Public can view active products" ON products
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage products" ON products
  FOR ALL USING (is_admin());

-- Product Images
CREATE POLICY "Public can view product images" ON product_images
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage product images" ON product_images
  FOR ALL USING (is_admin());

-- Service Packages
CREATE POLICY "Public can view active service packages" ON service_packages
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage service packages" ON service_packages
  FOR ALL USING (is_admin());

-- Site Settings
CREATE POLICY "Public can view site settings" ON site_settings
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage site settings" ON site_settings
  FOR ALL USING (is_admin());

-- Orders
CREATE POLICY "Public can insert orders" ON orders
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage orders" ON orders
  FOR ALL USING (is_admin());

-- Order Items
CREATE POLICY "Public can insert order items" ON order_items
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage order items" ON order_items
  FOR ALL USING (is_admin());

-- Bookings
CREATE POLICY "Public can insert bookings" ON bookings
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage bookings" ON bookings
  FOR ALL USING (is_admin());

-- Promo Codes
CREATE POLICY "Public can view promo codes" ON promo_codes
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage promo codes" ON promo_codes
  FOR ALL USING (is_admin());


-- Storage Policies
-- Note: Requires `storage.buckets` and `storage.objects` which are created by Supabase Storage by default.
-- Ensure we are running these on the actual Storage schema once provisioned.
-- (If running via SQL editor in Supabase Dashboard, these will work. If running locally, you must create storage schema first).
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('site-assets', 'site-assets', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Admins can manage product images" ON storage.objects
  FOR ALL USING (bucket_id = 'product-images' AND is_admin());

CREATE POLICY "Public can view site assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'site-assets');
CREATE POLICY "Admins can manage site assets" ON storage.objects
  FOR ALL USING (bucket_id = 'site-assets' AND is_admin());

-- Seed Data

-- 1. Insert Categories
INSERT INTO categories (name, slug, position) VALUES
('Lighting', 'lighting', 1),
('Exterior', 'exterior', 2),
('Interior', 'interior', 3),
('Performance', 'performance', 4),
('Wheels', 'wheels', 5),
('Audio', 'audio', 6);

-- 2. Insert Products
DO $$
DECLARE
  lighting_id uuid := (SELECT id FROM categories WHERE slug = 'lighting');
  exterior_id uuid := (SELECT id FROM categories WHERE slug = 'exterior');
  interior_id uuid := (SELECT id FROM categories WHERE slug = 'interior');
  performance_id uuid := (SELECT id FROM categories WHERE slug = 'performance');
  wheels_id uuid := (SELECT id FROM categories WHERE slug = 'wheels');
  audio_id uuid := (SELECT id FROM categories WHERE slug = 'audio');
  
  p1_id uuid := gen_random_uuid();
  p2_id uuid := gen_random_uuid();
  p3_id uuid := gen_random_uuid();
  p4_id uuid := gen_random_uuid();
  p5_id uuid := gen_random_uuid();
  p6_id uuid := gen_random_uuid();
  p7_id uuid := gen_random_uuid();
  p8_id uuid := gen_random_uuid();
  p9_id uuid := gen_random_uuid();
  p10_id uuid := gen_random_uuid();
  p11_id uuid := gen_random_uuid();
  p12_id uuid := gen_random_uuid();
BEGIN
  INSERT INTO products (id, category_id, name, slug, description, price, make, stock_quantity, rating, is_active) VALUES
  (p1_id, lighting_id, 'LED Headlights', 'led-headlights', 'High-performance LED headlights for superior visibility.', 12000, 'Universal', 50, 4.5, true),
  (p2_id, exterior_id, 'Carbon Fiber Spoiler', 'carbon-fiber-spoiler', 'Lightweight carbon fiber spoiler for aerodynamics and style.', 29000, 'Universal', 20, 4.8, true),
  (p3_id, interior_id, 'Racing Seats', 'racing-seats', 'Ergonomic racing seats for maximum comfort and support.', 44000, 'Universal', 15, 4.7, true),
  (p4_id, performance_id, 'Performance Exhaust', 'performance-exhaust', 'Stainless steel exhaust system for increased power and sound.', 59000, 'Universal', 10, 4.9, true),
  (p5_id, wheels_id, 'Alloy Wheels 18"', 'alloy-wheels-18', 'Stylish 18-inch alloy wheels to upgrade your ride.', 79000, 'Universal', 25, 4.6, true),
  (p6_id, audio_id, 'Premium Sound System', 'premium-sound-system', 'Complete sound system for an immersive audio experience.', 89000, 'Universal', 12, 4.8, true),
  (p7_id, exterior_id, 'Front Grille', 'front-grille', 'Aggressive front grille to transform your vehicle''s look.', 17000, 'Universal', 30, 4.4, true),
  (p8_id, interior_id, 'Dashboard Camera', 'dashboard-camera', 'Full HD dash cam to record your journeys.', 14000, 'Universal', 40, 4.6, true),
  (p9_id, lighting_id, 'Fog Lights', 'fog-lights', 'Bright fog lights for better visibility in poor weather.', 8000, 'Universal', 60, 4.3, true),
  (p10_id, performance_id, 'Performance Air Filter', 'performance-air-filter', 'High-flow air filter for improved engine performance.', 7000, 'Universal', 100, 4.5, true),
  (p11_id, wheels_id, 'Chrome Wheels 20"', 'chrome-wheels-20', 'Luxurious 20-inch chrome wheels for a standout look.', 99000, 'Universal', 8, 4.9, true),
  (p12_id, audio_id, 'Subwoofer', 'subwoofer', 'Powerful subwoofer for earth-shaking bass.', 24000, 'Universal', 22, 4.7, true);
END $$;


-- 3. Insert Service Packages
INSERT INTO service_packages (name, slug, description, price, duration_minutes, position, is_active) VALUES
('Basic Maintenance', 'basic-maintenance', 'Standard oil change, filter replacement, and fluid top-up.', 39.99, 30, 1, true),
('Synthetic Oil Change', 'synthetic-oil-change', 'Premium synthetic oil change with full system inspection.', 69.99, 30, 2, true),
('Full Service & Inspection', 'full-service-and-inspection', 'Comprehensive service including engine diagnostic and brake check.', 129.99, 90, 3, true);

-- 4. Sample Orders
DO $$
DECLARE
  order_id1 uuid := gen_random_uuid();
  order_id2 uuid := gen_random_uuid();
  p1_id uuid := (SELECT id FROM products WHERE slug = 'led-headlights');
  p2_id uuid := (SELECT id FROM products WHERE slug = 'dashboard-camera');
BEGIN
  INSERT INTO orders (id, order_number, customer_name, email, phone, subtotal, total, status) VALUES
  (order_id1, 'YA-20260724-0001', 'John Doe', 'john@example.com', '123456789', 12000, 12000, 'delivered'),
  (order_id2, 'YA-20260724-0002', 'Jane Smith', 'jane@example.com', '987654321', 14000, 14000, 'pending');

  IF p1_id IS NOT NULL THEN
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
    (order_id1, p1_id, 'LED Headlights', 12000, 1, 12000);
  END IF;

  IF p2_id IS NOT NULL THEN
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
    (order_id2, p2_id, 'Dashboard Camera', 14000, 1, 14000);
  END IF;
END $$;

-- 5. Sample Bookings
DO $$
DECLARE
  sp1_id uuid := (SELECT id FROM service_packages WHERE slug = 'basic-maintenance');
  sp2_id uuid := (SELECT id FROM service_packages WHERE slug = 'synthetic-oil-change');
BEGIN
  IF sp1_id IS NOT NULL THEN
    INSERT INTO bookings (booking_number, service_package_id, customer_name, email, phone, preferred_date, preferred_time, status) VALUES
    ('BK-20260724-001', sp1_id, 'Alice Brown', 'alice@example.com', '555123456', '2026-07-25', '10:00:00', 'confirmed');
  END IF;

  IF sp2_id IS NOT NULL THEN
    INSERT INTO bookings (booking_number, service_package_id, customer_name, email, phone, preferred_date, preferred_time, status) VALUES
    ('BK-20260724-002', sp2_id, 'Bob White', 'bob@example.com', '555987654', '2026-07-26', '14:00:00', 'pending');
  END IF;
END $$;

-- 6. Trigger to automatically create profiles for new users
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role)
  VALUES (NEW.id, 'super_admin');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill existing users just in case
INSERT INTO public.profiles (id, role)
SELECT id, 'super_admin'
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles);
