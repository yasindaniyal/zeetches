-- =============================================================================
-- WristWatche Production Hardening Migration
-- File: 20260624_production_hardening.sql
-- Safe to run multiple times — uses IF NOT EXISTS / DO $$ everywhere.
-- Run this entire file in Supabase SQL Editor.
-- =============================================================================


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 1 — CRITICAL BUG FIXES: Missing RLS INSERT/DELETE policies
-- ─────────────────────────────────────────────────────────────────────────────

-- Bug 1a: order_items INSERT policy for authenticated users (checkout was silently broken)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'order_items' AND policyname = 'order_items_insert_own'
  ) THEN
    CREATE POLICY "order_items_insert_own" ON order_items
      FOR INSERT WITH CHECK (
        EXISTS (
          SELECT 1 FROM orders
          WHERE orders.id = order_items.order_id
            AND orders.user_id = auth.uid()
        )
      );
  END IF;
END $$;

-- Bug 1b: order_items INSERT policy for admin (service operations)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'order_items' AND policyname = 'order_items_admin_insert'
  ) THEN
    CREATE POLICY "order_items_admin_insert" ON order_items
      FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- Bug 2: inventory_audit INSERT — needed by reserve_inventory() and release_inventory() Postgres functions
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'inventory_audit' AND policyname = 'inventory_audit_insert_fn'
  ) THEN
    -- These inserts come exclusively from trusted server-side Postgres functions,
    -- not the browser client. WITH CHECK (true) is safe here.
    CREATE POLICY "inventory_audit_insert_fn" ON inventory_audit
      FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- Bug 3: orders DELETE — needed by checkout rollback when inventory reservation fails
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'orders' AND policyname = 'orders_delete_own'
  ) THEN
    CREATE POLICY "orders_delete_own" ON orders
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 2 — RLS POLICY COMPLETENESS AUDIT: all missing operations per table
-- ─────────────────────────────────────────────────────────────────────────────

-- brands: missing DELETE
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'brands' AND policyname = 'brands_admin_delete'
  ) THEN
    CREATE POLICY "brands_admin_delete" ON brands
      FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- categories: missing DELETE
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'categories' AND policyname = 'categories_admin_delete'
  ) THEN
    CREATE POLICY "categories_admin_delete" ON categories
      FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- product_images: missing UPDATE
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'product_images' AND policyname = 'images_admin_update'
  ) THEN
    CREATE POLICY "images_admin_update" ON product_images
      FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- product_variants: missing DELETE
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'product_variants' AND policyname = 'variants_admin_delete'
  ) THEN
    CREATE POLICY "variants_admin_delete" ON product_variants
      FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- coupons: missing DELETE + admin needs to read all (including inactive) for management
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'coupons' AND policyname = 'coupons_admin_delete'
  ) THEN
    CREATE POLICY "coupons_admin_delete" ON coupons
      FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'coupons' AND policyname = 'coupons_admin_read'
  ) THEN
    CREATE POLICY "coupons_admin_read" ON coupons
      FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- profiles: admin needs to read all profiles for order management dashboard
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profiles' AND policyname = 'profiles_admin_read'
  ) THEN
    CREATE POLICY "profiles_admin_read" ON profiles
      FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- order_items: admin UPDATE (for fulfillment adjustments)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'order_items' AND policyname = 'order_items_admin_update'
  ) THEN
    CREATE POLICY "order_items_admin_update" ON order_items
      FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- order_items: admin DELETE (for order cancellations)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'order_items' AND policyname = 'order_items_admin_delete'
  ) THEN
    CREATE POLICY "order_items_admin_delete" ON order_items
      FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;

-- inventory_audit: admin UPDATE (for manual adjustments)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'inventory_audit' AND policyname = 'inventory_audit_admin_update'
  ) THEN
    CREATE POLICY "inventory_audit_admin_update" ON inventory_audit
      FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 3 — SCHEMA: updated_at column additions for tables missing it
-- ─────────────────────────────────────────────────────────────────────────────

-- brands: no updated_at in original schema
ALTER TABLE brands ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- categories: no updated_at in original schema
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- product_variants: no updated_at in original schema
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- product_images: no updated_at in original schema
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- addresses: no updated_at in original schema
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- coupons: no updated_at in original schema
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- order_items: no updated_at in original schema
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- wishlists: no updated_at (expected, immutable)
-- inventory_audit: append-only audit log, no updated_at (correct)


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 4 — updated_at auto-trigger function (create once, reuse for all tables)
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to: products (already has updated_at)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_products_updated_at'
  ) THEN
    CREATE TRIGGER trg_products_updated_at
      BEFORE UPDATE ON products
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: brands
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_brands_updated_at'
  ) THEN
    CREATE TRIGGER trg_brands_updated_at
      BEFORE UPDATE ON brands
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: categories
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_categories_updated_at'
  ) THEN
    CREATE TRIGGER trg_categories_updated_at
      BEFORE UPDATE ON categories
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: product_variants
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_product_variants_updated_at'
  ) THEN
    CREATE TRIGGER trg_product_variants_updated_at
      BEFORE UPDATE ON product_variants
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: product_images
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_product_images_updated_at'
  ) THEN
    CREATE TRIGGER trg_product_images_updated_at
      BEFORE UPDATE ON product_images
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: profiles (already has updated_at)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_updated_at'
  ) THEN
    CREATE TRIGGER trg_profiles_updated_at
      BEFORE UPDATE ON profiles
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: addresses
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_addresses_updated_at'
  ) THEN
    CREATE TRIGGER trg_addresses_updated_at
      BEFORE UPDATE ON addresses
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: coupons
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_coupons_updated_at'
  ) THEN
    CREATE TRIGGER trg_coupons_updated_at
      BEFORE UPDATE ON coupons
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: orders (already has updated_at)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_orders_updated_at'
  ) THEN
    CREATE TRIGGER trg_orders_updated_at
      BEFORE UPDATE ON orders
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: order_items
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_order_items_updated_at'
  ) THEN
    CREATE TRIGGER trg_order_items_updated_at
      BEFORE UPDATE ON order_items
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;

-- Apply trigger to: cart_items (already has updated_at)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_cart_items_updated_at'
  ) THEN
    CREATE TRIGGER trg_cart_items_updated_at
      BEFORE UPDATE ON cart_items
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 5 — MISSING INDEXES
-- (The initial schema already created some; adding the rest safely)
-- ─────────────────────────────────────────────────────────────────────────────

-- Products
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_products_new ON products(is_new) WHERE is_new = true;
-- idx_products_brand, idx_products_category already exist in 001 migration
-- idx_orders_user, idx_orders_status, idx_order_items_order already exist in 001

-- Orders
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- Order items
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

-- Cart items: partial index for session-based (guest) carts
-- idx_cart_items_user and idx_cart_items_session already exist in 001 migration, but add partial:
CREATE INDEX IF NOT EXISTS idx_cart_items_session_partial ON cart_items(session_id) WHERE session_id IS NOT NULL;

-- Product images and variants (already exist in 001, but add IF NOT EXISTS guard)
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);

-- Wishlists (already exists in 001)
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON wishlists(user_id);

-- Inventory audit
CREATE INDEX IF NOT EXISTS idx_inventory_audit_variant ON inventory_audit(variant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_audit_order ON inventory_audit(order_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- PART 6 — DATA INTEGRITY CONSTRAINTS
-- ─────────────────────────────────────────────────────────────────────────────

-- Prevent negative inventory
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_inventory_non_negative'
  ) THEN
    ALTER TABLE product_variants
      ADD CONSTRAINT chk_inventory_non_negative
      CHECK (inventory_quantity >= 0);
  END IF;
END $$;

-- Prevent zero/negative product base prices
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_price_positive'
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT chk_price_positive
      CHECK (base_price > 0);
  END IF;
END $$;

-- Variant price adjustments must not be absurdly negative
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_price_adjustment'
  ) THEN
    ALTER TABLE product_variants
      ADD CONSTRAINT chk_price_adjustment
      CHECK (price_adjustment >= -99999);
  END IF;
END $$;

-- Order totals must be non-negative
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_order_total_positive'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT chk_order_total_positive
      CHECK (total >= 0);
  END IF;
END $$;

-- order_items: quantity already has CHECK (quantity > 0) in 001_initial_schema,
-- but unit_price does not — add it:
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_unit_price_positive'
  ) THEN
    ALTER TABLE order_items
      ADD CONSTRAINT chk_unit_price_positive
      CHECK (unit_price >= 0);
  END IF;
END $$;

-- Coupon percentage must be 0–100
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_percentage_range'
  ) THEN
    ALTER TABLE coupons
      ADD CONSTRAINT chk_percentage_range
      CHECK (
        (discount_type = 'percentage' AND discount_value BETWEEN 0 AND 100)
        OR discount_type != 'percentage'
      );
  END IF;
END $$;

-- Coupon end date must be after start date
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_coupon_dates'
  ) THEN
    ALTER TABLE coupons
      ADD CONSTRAINT chk_coupon_dates
      CHECK (valid_until > valid_from);
  END IF;
END $$;


-- =============================================================================
-- END OF MIGRATION
-- =============================================================================
