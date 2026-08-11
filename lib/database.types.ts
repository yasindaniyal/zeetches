export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      brands: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          logo_url: string | null
          is_featured: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          logo_url?: string | null
          is_featured?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          logo_url?: string | null
          is_featured?: boolean
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          parent_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          created_at?: string
        }
      }
      products: {
        Row: {
          id: string
          brand_id: string
          category_id: string | null
          name: string
          slug: string
          sku: string
          description: string | null
          short_description: string | null
          base_price: number
          compare_at_price: number | null
          movement_type: 'automatic' | 'quartz' | 'manual' | 'smart' | null
          case_size_mm: number | null
          case_material: string | null
          glass_type: string | null
          water_resistance_m: number | null
          dial_color: string | null
          strap_material: string | null
          strap_color: string | null
          gender: 'men' | 'women' | 'unisex' | null
          weight_grams: number | null
          functions: string[] | null
          features: Json
          is_featured: boolean
          is_new: boolean
          is_active: boolean
          meta_title: string | null
          meta_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          brand_id: string
          category_id?: string | null
          name: string
          slug: string
          sku: string
          description?: string | null
          short_description?: string | null
          base_price: number
          compare_at_price?: number | null
          movement_type?: 'automatic' | 'quartz' | 'manual' | 'smart' | null
          case_size_mm?: number | null
          case_material?: string | null
          glass_type?: string | null
          water_resistance_m?: number | null
          dial_color?: string | null
          strap_material?: string | null
          strap_color?: string | null
          gender?: 'men' | 'women' | 'unisex' | null
          weight_grams?: number | null
          functions?: string[] | null
          features?: Json
          is_featured?: boolean
          is_new?: boolean
          is_active?: boolean
          meta_title?: string | null
          meta_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          brand_id?: string
          category_id?: string | null
          name?: string
          slug?: string
          sku?: string
          description?: string | null
          short_description?: string | null
          base_price?: number
          compare_at_price?: number | null
          movement_type?: 'automatic' | 'quartz' | 'manual' | 'smart' | null
          case_size_mm?: number | null
          case_material?: string | null
          glass_type?: string | null
          water_resistance_m?: number | null
          dial_color?: string | null
          strap_material?: string | null
          strap_color?: string | null
          gender?: 'men' | 'women' | 'unisex' | null
          weight_grams?: number | null
          functions?: string[] | null
          features?: Json
          is_featured?: boolean
          is_new?: boolean
          is_active?: boolean
          meta_title?: string | null
          meta_description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          sku: string
          strap_material: string | null
          strap_color: string | null
          dial_color: string | null
          price_adjustment: number
          inventory_quantity: number
          low_stock_threshold: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          sku: string
          strap_material?: string | null
          strap_color?: string | null
          dial_color?: string | null
          price_adjustment?: number
          inventory_quantity: number
          low_stock_threshold?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          sku?: string
          strap_material?: string | null
          strap_color?: string | null
          dial_color?: string | null
          price_adjustment?: number
          inventory_quantity?: number
          low_stock_threshold?: number
          is_active?: boolean
          created_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          url: string
          alt_text: string | null
          is_primary: boolean
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          url: string
          alt_text?: string | null
          is_primary?: boolean
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          url?: string
          alt_text?: string | null
          is_primary?: boolean
          display_order?: number
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string | null
          first_name: string | null
          last_name: string | null
          phone: string | null
          avatar_url: string | null
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          label: string
          recipient_name: string
          phone: string
          street_address: string
          apartment: string | null
          city: string
          province: string
          postal_code: string | null
          country: string
          is_default: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          label?: string
          recipient_name: string
          phone: string
          street_address: string
          apartment?: string | null
          city: string
          province: string
          postal_code?: string | null
          country?: string
          is_default?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          label?: string
          recipient_name?: string
          phone?: string
          street_address?: string
          apartment?: string | null
          city?: string
          province?: string
          postal_code?: string | null
          country?: string
          is_default?: boolean
          created_at?: string
        }
      }
      coupons: {
        Row: {
          id: string
          code: string
          description: string | null
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          minimum_order_value: number
          maximum_discount: number | null
          applicable_brand_ids: string[] | null
          applicable_category_ids: string[] | null
          usage_limit: number | null
          used_count: number
          valid_from: string
          valid_until: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          description?: string | null
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          minimum_order_value?: number
          maximum_discount?: number | null
          applicable_brand_ids?: string[] | null
          applicable_category_ids?: string[] | null
          usage_limit?: number | null
          used_count?: number
          valid_from: string
          valid_until: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          description?: string | null
          discount_type?: 'percentage' | 'fixed'
          discount_value?: number
          minimum_order_value?: number
          maximum_discount?: number | null
          applicable_brand_ids?: string[] | null
          applicable_category_ids?: string[] | null
          usage_limit?: number | null
          used_count?: number
          valid_from?: string
          valid_until?: string
          is_active?: boolean
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          order_number: string
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal: number
          discount: number
          shipping_cost: number
          tax: number
          total: number
          coupon_id: string | null
          shipping_address: Json
          billing_address: Json | null
          payment_method: string | null
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_intent_id: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          order_number: string
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal: number
          discount?: number
          shipping_cost?: number
          tax?: number
          total: number
          coupon_id?: string | null
          shipping_address: Json
          billing_address?: Json | null
          payment_method?: string | null
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_intent_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          order_number?: string
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal?: number
          discount?: number
          shipping_cost?: number
          tax?: number
          total?: number
          coupon_id?: string | null
          shipping_address?: Json
          billing_address?: Json | null
          payment_method?: string | null
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_intent_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          variant_id: string | null
          product_name: string
          variant_info: Json | null
          quantity: number
          unit_price: number
          total_price: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          variant_id?: string | null
          product_name: string
          variant_info?: Json | null
          quantity: number
          unit_price: number
          total_price: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          variant_id?: string | null
          product_name?: string
          variant_info?: Json | null
          quantity?: number
          unit_price?: number
          total_price?: number
          created_at?: string
        }
      }
      wishlists: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          created_at?: string
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          product_id: string
          variant_id: string | null
          quantity: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          product_id: string
          variant_id?: string | null
          quantity: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          product_id?: string
          variant_id?: string | null
          quantity?: number
          created_at?: string
          updated_at?: string
        }
      }
      inventory_audit: {
        Row: {
          id: string
          variant_id: string
          order_id: string | null
          quantity_change: number
          quantity_before: number
          quantity_after: number
          action: 'reserve' | 'release' | 'purchase' | 'restock' | 'adjustment'
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          variant_id: string
          order_id?: string | null
          quantity_change: number
          quantity_before: number
          quantity_after: number
          action: 'reserve' | 'release' | 'purchase' | 'restock' | 'adjustment'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          variant_id?: string
          order_id?: string | null
          quantity_change?: number
          quantity_before?: number
          quantity_after?: number
          action?: 'reserve' | 'release' | 'purchase' | 'restock' | 'adjustment'
          notes?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      reserve_inventory: {
        Args: {
          p_variant_id: string
          p_quantity: number
          p_order_id: string
        }
        Returns: boolean
      }
      release_inventory: {
        Args: {
          p_variant_id: string
          p_quantity: number
          p_order_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

export type Brand = Tables<'brands'>
export type Category = Tables<'categories'>
export type Product = Tables<'products'>
export type ProductVariant = Tables<'product_variants'>
export type ProductImage = Tables<'product_images'>
export type Profile = Tables<'profiles'>
export type Address = Tables<'addresses'>
export type Coupon = Tables<'coupons'>
export type Order = Tables<'orders'>
export type OrderItem = Tables<'order_items'>
export type Wishlist = Tables<'wishlists'>
export type CartItem = Tables<'cart_items'>

export type ProductWithRelations = Product & {
  brand: Brand
  category: Category | null
  images: ProductImage[]
  variants: ProductVariant[]
}

export type CartItemWithProduct = CartItem & {
  product: ProductWithRelations
  variant: ProductVariant | null
}
