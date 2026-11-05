-- ==============================================================================
-- TEST SEED DATA FOR AUTO CARE WEBSTORE
-- ==============================================================================

-- 1. Categories
INSERT INTO categories (name, slug, position) VALUES
('Lighting', 'lighting', 1),
('Exterior', 'exterior', 2),
('Interior', 'interior', 3),
('Performance', 'performance', 4),
('Wheels', 'wheels', 5),
('Audio', 'audio', 6)
ON CONFLICT (slug) DO UPDATE SET position = EXCLUDED.position;

-- 2. Products & Product Images
DO $$
DECLARE
  cat_lighting uuid := (SELECT id FROM categories WHERE slug = 'lighting' LIMIT 1);
  cat_exterior uuid := (SELECT id FROM categories WHERE slug = 'exterior' LIMIT 1);
  cat_interior uuid := (SELECT id FROM categories WHERE slug = 'interior' LIMIT 1);
  cat_performance uuid := (SELECT id FROM categories WHERE slug = 'performance' LIMIT 1);

  p_led_id uuid;
  p_spoiler_id uuid;
  p_seats_id uuid;
  p_filter_id uuid;
BEGIN
  -- Insert or update products
  INSERT INTO products (category_id, name, slug, description, price, compare_at_price, sku, make, model, stock_quantity, rating, is_featured, is_active)
  VALUES (cat_lighting, '{"en":"LED Headlights Pro","fr":"Phares LED Pro","ar":"مصابيح أمامية LED برو"}', 'led-headlights-pro', '{"en":"High-performance LED headlights for superior visibility.","fr":"Phares LED haute performance pour une visibilité supérieure.","ar":"مصابيح أمامية LED عالية الأداء لرؤية فائقة."}', 12000.00, 14000.00, 'TEST-LED-001', 'Universal', 'All Models', 25, 4.8, true, true)
  ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price
  RETURNING id INTO p_led_id;

  INSERT INTO products (category_id, name, slug, description, price, compare_at_price, sku, make, model, stock_quantity, rating, is_featured, is_active)
  VALUES (cat_exterior, '{"en":"Carbon Fiber Spoiler Pro","fr":"Aileron Fibre de Carbone Pro","ar":"جناح خلفي من ألياف الكربون"}', 'carbon-fiber-spoiler-pro', '{"en":"Lightweight aerodynamic rear spoiler.","fr":"Aileron arrière aérodynamique ultra-léger.","ar":"جناح خلفي ديناميكي هوائي خفيف الوزن."}', 29000.00, 32000.00, 'TEST-EXT-002', 'Universal', 'All Models', 10, 4.9, true, true)
  ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price
  RETURNING id INTO p_spoiler_id;

  INSERT INTO products (category_id, name, slug, description, price, compare_at_price, sku, make, model, stock_quantity, rating, is_featured, is_active)
  VALUES (cat_interior, '{"en":"Sport Ergonomic Seat Covers","fr":"Housses de Sièges Sport","ar":"أغطية مقاعد رياضية مريحة"}', 'sport-ergonomic-seat-covers', '{"en":"Breathable, premium comfort racing-inspired seat covers.","fr":"Housses de sièges respirantes inspirées du sport automobile.","ar":"أغطية مقاعد مستوحاة من سباقات السيارات ومريحة."}', 18000.00, null, 'TEST-INT-003', 'Universal', 'All Models', 15, 4.6, false, true)
  ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price
  RETURNING id INTO p_seats_id;

  INSERT INTO products (category_id, name, slug, description, price, compare_at_price, sku, make, model, stock_quantity, rating, is_featured, is_active)
  VALUES (cat_performance, '{"en":"High-Flow Performance Air Filter Pro","fr":"Filtre à Air Haute Performance Pro","ar":"فلتر هواء عالي الأداء"}', 'high-flow-performance-air-filter-pro', '{"en":"Washable high-flow intake filter for increased horsepower.","fr":"Filtre d admission haute performance lavable.","ar":"فلتر سحب هواء عالي التدفق قابل للغسل لزيادة قوة المحرك."}', 8500.00, 9500.00, 'TEST-PRF-004', 'Universal', 'All Models', 40, 4.7, false, true)
  ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price
  RETURNING id INTO p_filter_id;

  -- Insert images linked to the resolved product IDs
  IF p_led_id IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, public_id, alt_text, position) VALUES
    (p_led_id, 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80', 'test_seed_led', 'LED Headlights Pro', 0)
    ON CONFLICT DO NOTHING;
  END IF;

  IF p_spoiler_id IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, public_id, alt_text, position) VALUES
    (p_spoiler_id, 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80', 'test_seed_spoiler', 'Carbon Fiber Spoiler Pro', 0)
    ON CONFLICT DO NOTHING;
  END IF;

  IF p_seats_id IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, public_id, alt_text, position) VALUES
    (p_seats_id, 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80', 'test_seed_seats', 'Sport Seat Covers', 0)
    ON CONFLICT DO NOTHING;
  END IF;

  IF p_filter_id IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, public_id, alt_text, position) VALUES
    (p_filter_id, 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80', 'test_seed_filter', 'Air Filter Pro', 0)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- 3. Service Packages
INSERT INTO service_packages (name, slug, description, price, duration_minutes, position, is_active) VALUES
('Basic Maintenance & Oil Change', 'basic-maintenance-service', 'Standard oil change, filter replacement, and multi-point vehicle inspection.', 4500.00, 30, 1, true),
('Premium Synthetic Oil Change', 'synthetic-oil-change-service', 'Full synthetic 5W-30 / 5W-40 oil service, OEM filter, and diagnostic scan.', 8500.00, 45, 2, true),
('Complete Full Service & Tune-Up', 'full-service-tune-up-service', 'Comprehensive engine diagnostic, brake inspection, all fluid top-ups, and filter replacement.', 15000.00, 90, 3, true)
ON CONFLICT (slug) DO NOTHING;

-- 4. Sample Orders & Order Items
DO $$
DECLARE
  order_1_id uuid := gen_random_uuid();
  order_2_id uuid := gen_random_uuid();
  prod_led uuid := (SELECT id FROM products WHERE slug = 'led-headlights-pro' LIMIT 1);
  prod_filter uuid := (SELECT id FROM products WHERE slug = 'high-flow-performance-air-filter-pro' LIMIT 1);
BEGIN
  INSERT INTO orders (id, order_number, customer_name, email, phone, address, city, subtotal, tax, discount, total, promo_code, status, notes)
  VALUES
  (order_1_id, 'TEST-ORD-0001', 'Test Customer Alpha', 'test.alpha@example.com', '0550123456', '12 Rue Didouche Mourad', 'Alger - Alger Centre', 12000.00, 0, 0, 12000.00, null, 'confirmed', 'Test Order - Home Delivery')
  ON CONFLICT (order_number) DO NOTHING;

  INSERT INTO orders (id, order_number, customer_name, email, phone, address, city, subtotal, tax, discount, total, promo_code, status, notes)
  VALUES
  (order_2_id, 'TEST-ORD-0002', 'Test Customer Beta', 'test.beta@example.com', '0770987654', 'Bureau Yalidine Blida', 'Blida - Blida', 8500.00, 0, 0, 8500.00, null, 'pending', 'Test Order - Stop Desk')
  ON CONFLICT (order_number) DO NOTHING;

  IF prod_led IS NOT NULL THEN
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal)
    SELECT id, prod_led, 'LED Headlights Pro', 12000.00, 1, 12000.00 FROM orders WHERE order_number = 'TEST-ORD-0001'
    ON CONFLICT DO NOTHING;
  END IF;

  IF prod_filter IS NOT NULL THEN
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal)
    SELECT id, prod_filter, 'High-Flow Performance Air Filter Pro', 8500.00, 1, 8500.00 FROM orders WHERE order_number = 'TEST-ORD-0002'
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- 5. Sample Bookings
DO $$
DECLARE
  pkg_1 uuid := (SELECT id FROM service_packages WHERE slug IN ('basic-maintenance-service', 'basic-maintenance') LIMIT 1);
  pkg_2 uuid := (SELECT id FROM service_packages WHERE slug IN ('synthetic-oil-change-service', 'synthetic-oil-change') LIMIT 1);
BEGIN
  IF pkg_1 IS NOT NULL THEN
    INSERT INTO bookings (booking_number, service_package_id, customer_name, email, phone, vehicle_make, vehicle_model, vehicle_year, license_plate, preferred_date, preferred_time, status, notes)
    VALUES ('TEST-BK-0001', pkg_1, 'Karim Benali', 'karim.test@example.com', '0661234567', 'Volkswagen', 'Golf 7', 2018, '01234-118-16', CURRENT_DATE + INTERVAL '1 day', '10:00:00', 'confirmed', 'Test appointment for basic oil service')
    ON CONFLICT (booking_number) DO NOTHING;
  END IF;

  IF pkg_2 IS NOT NULL THEN
    INSERT INTO bookings (booking_number, service_package_id, customer_name, email, phone, vehicle_make, vehicle_model, vehicle_year, license_plate, preferred_date, preferred_time, status, notes)
    VALUES ('TEST-BK-0002', pkg_2, 'Samir Mahrez', 'samir.test@example.com', '0555987654', 'Seat', 'Leon', 2020, '09876-120-09', CURRENT_DATE + INTERVAL '2 day', '14:00:00', 'pending', 'Test appointment for synthetic oil change')
    ON CONFLICT (booking_number) DO NOTHING;
  END IF;
END $$;

-- 6. Test Promo Codes
INSERT INTO promo_codes (code, discount_type, discount_value, min_order_amount, max_uses, used_count, is_active)
VALUES
('WELCOME10', 'percentage', 10.00, 5000.00, 100, 0, true),
('FIXED500', 'fixed', 500.00, 3000.00, 50, 0, true)
ON CONFLICT (code) DO NOTHING;

-- 7. Site Settings Default Seed
INSERT INTO site_settings (key, value) VALUES
('general', '{"store_name":"Auto Care","phone":"+213 550 00 00 00","email":"contact@yacine-lubrifiants.dz","address":"Blida, Algérie","currency":"DZD"}'::jsonb),
('business_hours', '{"saturday":{"open":"08:00","close":"18:00","closed":false},"sunday":{"open":"08:00","close":"18:00","closed":false},"monday":{"open":"08:00","close":"18:00","closed":false},"tuesday":{"open":"08:00","close":"18:00","closed":false},"wednesday":{"open":"08:00","close":"18:00","closed":false},"thursday":{"open":"08:00","close":"18:00","closed":false},"friday":{"open":"08:00","close":"12:00","closed":true}}'::jsonb),
('map_location', '{"embed_url":"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2482.3538386162063!2d-0.05442278841468648!3d51.525069609295635!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48761dc41f8d728b%3A0x77dbf2d218986968!2sAutocare%20MOT%2C%20Tyres%20%26%20Service%20Centre!5e0!3m2!1sen!2sdz!4v1793343123423!5m2!1sen!2sdz"}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
