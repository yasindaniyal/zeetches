-- =============================================================================
-- WristWatche — Seed Data Wipe
-- File: 20260624_wipe_seed_data.sql
--
-- ⚠️  REVIEW BEFORE RUNNING:
--   This wipes only seed brand IDs (hardcoded UUIDs from 003_seed_data.sql).
--   It will NOT touch any real products, real brands, or real orders.
--   Run this ONCE in Supabase SQL Editor before going live.
-- =============================================================================

-- Step 1: Wipe inventory_audit rows tied to seed product variants
DELETE FROM inventory_audit
  WHERE variant_id IN (
    SELECT pv.id FROM product_variants pv
    JOIN products p ON pv.product_id = p.id
    WHERE p.brand_id IN (
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
      '33333333-3333-3333-3333-333333333333',
      '44444444-4444-4444-4444-444444444444',
      '55555555-5555-5555-5555-555555555555'
    )
  );

-- Step 2: Wipe cart_items for seed products
DELETE FROM cart_items
  WHERE product_id IN (
    SELECT id FROM products
    WHERE brand_id IN (
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
      '33333333-3333-3333-3333-333333333333',
      '44444444-4444-4444-4444-444444444444',
      '55555555-5555-5555-5555-555555555555'
    )
  );

-- Step 3: Wipe wishlists for seed products
DELETE FROM wishlists
  WHERE product_id IN (
    SELECT id FROM products
    WHERE brand_id IN (
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
      '33333333-3333-3333-3333-333333333333',
      '44444444-4444-4444-4444-444444444444',
      '55555555-5555-5555-5555-555555555555'
    )
  );

-- Step 4: Wipe product images for seed products
DELETE FROM product_images
  WHERE product_id IN (
    SELECT id FROM products
    WHERE brand_id IN (
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
      '33333333-3333-3333-3333-333333333333',
      '44444444-4444-4444-4444-444444444444',
      '55555555-5555-5555-5555-555555555555'
    )
  );

-- Step 5: Wipe product variants for seed products
DELETE FROM product_variants
  WHERE product_id IN (
    SELECT id FROM products
    WHERE brand_id IN (
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
      '33333333-3333-3333-3333-333333333333',
      '44444444-4444-4444-4444-444444444444',
      '55555555-5555-5555-5555-555555555555'
    )
  );

-- Step 6: Wipe seed products themselves
DELETE FROM products
  WHERE brand_id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555'
  );

-- Step 7: Wipe seed brands
DELETE FROM brands WHERE id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Step 8: Wipe seed categories
DELETE FROM categories WHERE id IN (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee'
);

-- =============================================================================
-- Verification query — should return 0 rows after the wipe:
-- SELECT COUNT(*) FROM products WHERE brand_id IN (
--   '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222',
--   '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444',
--   '55555555-5555-5555-5555-555555555555'
-- );
-- =============================================================================
