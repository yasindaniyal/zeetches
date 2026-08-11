-- Migration to support soft-deleting products to preserve order history
-- Run this in your Supabase SQL Editor

-- 1. Add is_active column to products if not exists
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 2. Populate existing rows to be true
UPDATE products SET is_active = true WHERE is_active IS NULL;
