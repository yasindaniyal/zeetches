import type {
  Brand,
  Category,
  Coupon,
  ProductWithRelations,
} from "@/lib/database.types";
import { createStaticClient } from "@/lib/supabase/static";
import { formatPrice } from "@/lib/utils";

export async function getProducts(
  limit?: number,
): Promise<ProductWithRelations[]> {
  const supabase = createStaticClient();

  let query = supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as ProductWithRelations[];
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithRelations | null> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("Error fetching product:", error);
    return null;
  }

  return data as ProductWithRelations;
}

export async function getFeaturedProducts(): Promise<ProductWithRelations[]> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("is_featured", true)
    .eq("is_active", true)
    .limit(6);

  if (error || !data || data.length === 0) {
    return getProducts(6);
  }

  return data as ProductWithRelations[];
}

export async function getNewArrivals(): Promise<ProductWithRelations[]> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("is_new", true)
    .eq("is_active", true)
    .limit(8);

  if (error || !data || data.length === 0) {
    return getProducts(8);
  }

  return data as ProductWithRelations[];
}

export async function getBrands(): Promise<Brand[]> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error fetching brands:", error);
    return [];
  }

  return data;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error fetching categories:", error);
    return [];
  }

  return data;
}

export async function searchProducts(
  query: string,
): Promise<ProductWithRelations[]> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("is_active", true)
    .or(`name.ilike.%${query}%,description.ilike.%${query}%`);

  if (error) {
    console.error("Error searching products:", error);
    return [];
  }

  return data as ProductWithRelations[];
}

export async function validateCoupon(
  code: string,
  orderTotal: number,
): Promise<{
  valid: boolean;
  coupon?: Coupon;
  message: string;
  discount: number;
}> {
  const supabase = createStaticClient();

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", code.toUpperCase())
    .eq("is_active", true)
    .single();

  if (!coupon || error) {
    return { valid: false, message: "Invalid promo code", discount: 0 };
  }

  const now = new Date();
  if (new Date(coupon.valid_from) > now || new Date(coupon.valid_until) < now) {
    return {
      valid: false,
      message: "This promo code has expired",
      discount: 0,
    };
  }

  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return {
      valid: false,
      message: "This promo code has reached its usage limit",
      discount: 0,
    };
  }

  if (orderTotal < coupon.minimum_order_value) {
    return {
      valid: false,
      message: `Minimum order of ${formatPrice(Number(coupon.minimum_order_value))} required`,
      discount: 0,
    };
  }

  let discount = 0;
  if (coupon.discount_type === "percentage") {
    discount = orderTotal * (coupon.discount_value / 100);
    if (coupon.maximum_discount) {
      discount = Math.min(discount, coupon.maximum_discount);
    }
  } else {
    discount = coupon.discount_value;
  }

  return {
    valid: true,
    coupon,
    message: `Code applied! You save Rs. ${Math.round(discount).toLocaleString("en-PK")}`,
    discount,
  };
}

export async function getProductById(
  id: string,
): Promise<ProductWithRelations | null> {
  const supabase = createStaticClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `,
    )
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("Error fetching product by ID:", error);
    return null;
  }

  return data as ProductWithRelations;
}
