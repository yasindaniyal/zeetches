-- Enable RLS on all tables
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_audit ENABLE ROW LEVEL SECURITY;

-- Brands: public read
CREATE POLICY "brands_public_read" ON brands FOR SELECT USING (true);
CREATE POLICY "brands_admin_write" ON brands FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "brands_admin_update" ON brands FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Categories: public read
CREATE POLICY "categories_public_read" ON categories FOR SELECT USING (true);
CREATE POLICY "categories_admin_write" ON categories FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "categories_admin_update" ON categories FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Products: public read, admin write
CREATE POLICY "products_public_read" ON products FOR SELECT USING (true);
CREATE POLICY "products_admin_insert" ON products FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "products_admin_update" ON products FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "products_admin_delete" ON products FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Product variants: public read, admin write
CREATE POLICY "variants_public_read" ON product_variants FOR SELECT USING (true);
CREATE POLICY "variants_admin_insert" ON product_variants FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "variants_admin_update" ON product_variants FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Product images: public read, admin write
CREATE POLICY "images_public_read" ON product_images FOR SELECT USING (true);
CREATE POLICY "images_admin_insert" ON product_images FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "images_admin_delete" ON product_images FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Profiles: users own their profile
CREATE POLICY "profiles_read_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Addresses: users manage own addresses
CREATE POLICY "addresses_read_own" ON addresses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "addresses_insert_own" ON addresses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "addresses_update_own" ON addresses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "addresses_delete_own" ON addresses FOR DELETE USING (auth.uid() = user_id);

-- Coupons: public read active coupons
CREATE POLICY "coupons_public_read" ON coupons FOR SELECT USING (is_active = true);
CREATE POLICY "coupons_admin_write" ON coupons FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "coupons_admin_update" ON coupons FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Orders: users own their orders
CREATE POLICY "orders_read_own" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "orders_insert_own" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "orders_update_own" ON orders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "orders_admin_read" ON orders FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "orders_admin_update" ON orders FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Order items: accessible via order ownership
CREATE POLICY "order_items_read_own" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "order_items_admin_read" ON order_items FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- Wishlists: users own their wishlist
CREATE POLICY "wishlists_read_own" ON wishlists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wishlists_insert_own" ON wishlists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wishlists_delete_own" ON wishlists FOR DELETE USING (auth.uid() = user_id);

-- Cart items: users own their cart
CREATE POLICY "cart_read_own" ON cart_items FOR SELECT USING (auth.uid() = user_id OR session_id IS NOT NULL);
CREATE POLICY "cart_insert_own" ON cart_items FOR INSERT WITH CHECK (auth.uid() = user_id OR session_id IS NOT NULL);
CREATE POLICY "cart_update_own" ON cart_items FOR UPDATE USING (auth.uid() = user_id OR session_id IS NOT NULL);
CREATE POLICY "cart_delete_own" ON cart_items FOR DELETE USING (auth.uid() = user_id OR session_id IS NOT NULL);

-- Inventory audit: admin only
CREATE POLICY "inventory_admin_read" ON inventory_audit FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- Function to reserve inventory atomically (prevents overselling)
CREATE OR REPLACE FUNCTION reserve_inventory(
  p_variant_id UUID,
  p_quantity INTEGER,
  p_order_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
  v_current_stock INTEGER;
  v_new_stock INTEGER;
BEGIN
  -- Get current stock with row lock
  SELECT inventory_quantity INTO v_current_stock
  FROM product_variants
    WHERE id = p_variant_id
  FOR UPDATE;

  -- Check if enough stock
  IF v_current_stock < p_quantity THEN
    RETURN FALSE;
  END IF;

  -- Update stock
  v_new_stock := v_current_stock - p_quantity;
  
  UPDATE product_variants
  SET inventory_quantity = v_new_stock
  WHERE id = p_variant_id;

  -- Log the change
  INSERT INTO inventory_audit (
    variant_id, order_id, quantity_change, 
    quantity_before, quantity_after, action
  ) VALUES (
    p_variant_id, p_order_id, -p_quantity,
    v_current_stock, v_new_stock, 'reserve'
  );

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to release inventory (for cancelled orders)
CREATE OR REPLACE FUNCTION release_inventory(
  p_variant_id UUID,
  p_quantity INTEGER,
  p_order_id UUID
) RETURNS VOID AS $$
DECLARE
  v_current_stock INTEGER;
BEGIN
  SELECT inventory_quantity INTO v_current_stock
  FROM product_variants WHERE id = p_variant_id FOR UPDATE;

  UPDATE product_variants
  SET inventory_quantity = v_current_stock + p_quantity
  WHERE id = p_variant_id;

  INSERT INTO inventory_audit (
    variant_id, order_id, quantity_change,
    quantity_before, quantity_after, action
  ) VALUES (
    p_variant_id, p_order_id, p_quantity,
    v_current_stock, v_current_stock + p_quantity, 'release'
  );
END;
$$ LANGUAGE plpgsql;