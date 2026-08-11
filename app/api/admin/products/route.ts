import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminSession } from "@/lib/admin-auth";

// GET all products, brands, categories, and orders
export async function GET(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();

    const { data: products, error: pError } = await supabase
      .from("products")
      .select(`
        *,
        brand:brands(*),
        category:categories(*),
        images:product_images(*),
        variants:product_variants(*)
      `)
      .order("created_at", { ascending: false });

    const { data: brands, error: bError } = await supabase
      .from("brands")
      .select("*")
      .order("name");

    const { data: categories, error: cError } = await supabase
      .from("categories")
      .select("*")
      .order("name");

    const { data: orders, error: oError } = await supabase
      .from("orders")
      .select(`
        *,
        user:profiles(*),
        items:order_items(
          id,
          quantity,
          unit_price,
          product:products(id, name),
          variant:product_variants(id, strap_color, dial_color)
        )
      `)
      .order("created_at", { ascending: false });

    if (pError || bError || cError) {
      console.error("Database fetch error:", { pError, bError, cError });
      return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
    }

    if (oError) {
      console.error("Database orders fetch error (ignored):", oError);
    }

    return NextResponse.json({
      products,
      brands,
      categories,
      orders: orders || [],
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST create a product
export async function POST(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const body = await request.json();
    const {
      name,
      brand_id,
      custom_brand_name,
      category_id,
      base_price,
      description,
      imageUrl,
      images, // array of { url, color, is_primary, display_order }
      variants, // array of { strap_material, strap_color, dial_color, inventory_quantity }
      movement_type,
      case_size_mm,
      case_material,
      glass_type,
      water_resistance_m,
      dial_color,
      strap_material,
      strap_color,
      gender,
      weight_grams,
      short_description,
      compare_at_price,
      is_new,
      is_featured,
    } = body;

    if (!name || !brand_id || !base_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let finalBrandId = brand_id;
    if (brand_id === "custom") {
      if (!custom_brand_name || !custom_brand_name.trim()) {
        return NextResponse.json({ error: "Brand name is required for custom brand selection" }, { status: 400 });
      }
      const cleanBrandName = custom_brand_name.trim();
      const { data: existingBrand } = await supabase
        .from("brands")
        .select("id")
        .ilike("name", cleanBrandName)
        .maybeSingle();

      if (existingBrand) {
        finalBrandId = existingBrand.id;
      } else {
        const brandSlug = cleanBrandName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
        const { data: newBrand, error: nbError } = await supabase
          .from("brands")
          .insert({ name: cleanBrandName, slug: brandSlug })
          .select()
          .single();

        if (nbError || !newBrand) {
          console.error("Error creating new brand:", nbError);
          return NextResponse.json({ error: "Failed to create new brand" }, { status: 500 });
        }
        finalBrandId = newBrand.id;
      }
    }

    // Generate slug and SKU
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
    const sku = "WTS-" + Math.floor(100000 + Math.random() * 900000);

    // Insert Product
    const { data: product, error: pError } = await supabase
      .from("products")
      .insert({
        name,
        brand_id: finalBrandId,
        category_id: category_id || null,
        base_price: parseFloat(base_price),
        description: description || "",
        slug,
        sku,
        is_new: is_new !== undefined ? Boolean(is_new) : true,
        is_featured: is_featured !== undefined ? Boolean(is_featured) : false,
        features: {},
        movement_type: movement_type || null,
        case_size_mm: case_size_mm ? parseFloat(case_size_mm) : null,
        case_material: case_material || null,
        glass_type: glass_type || null,
        water_resistance_m: water_resistance_m ? parseInt(water_resistance_m) : null,
        dial_color: dial_color || null,
        strap_material: strap_material || null,
        strap_color: strap_color || null,
        gender: gender || null,
        weight_grams: weight_grams ? parseFloat(weight_grams) : null,
        short_description: short_description || null,
        compare_at_price: compare_at_price ? parseFloat(compare_at_price) : null,
      })
      .select()
      .single();

    if (pError || !product) {
      console.error("Product insert error:", pError);
      return NextResponse.json({ error: pError?.message || "Failed to create product" }, { status: 500 });
    }

    // Insert Images
    if (images && Array.isArray(images) && images.length > 0) {
      const imagesData = images.map((img: any, idx: number) => ({
        product_id: product.id,
        url: img.url,
        alt_text: img.color ? `[Color:${img.color}]${img.alt_text || name}` : (img.alt_text || name),
        is_primary: !!img.is_primary,
        display_order: img.display_order !== undefined ? img.display_order : idx,
      }));
      const { error: imgError } = await supabase
        .from("product_images")
        .insert(imagesData);
      if (imgError) console.error("Images insert error:", imgError);
    } else if (imageUrl) {
      const { error: imgError } = await supabase
        .from("product_images")
        .insert({
          product_id: product.id,
          url: imageUrl,
          alt_text: name,
          is_primary: true,
          display_order: 0,
        });
      if (imgError) console.error("Image insert error:", imgError);
    }

    // Insert Variants
    if (variants && variants.length > 0) {
      const variantsData = variants.map((v: any, index: number) => ({
        product_id: product.id,
        sku: `${sku}-V${index + 1}`,
        strap_material: v.strap_material || "Steel",
        strap_color: v.strap_color || "Silver",
        dial_color: v.dial_color || "Black",
        price_adjustment: 0,
        inventory_quantity: parseInt(v.inventory_quantity) || 0,
        low_stock_threshold: 5,
        is_active: true,
      }));

      const { error: vError } = await supabase
        .from("product_variants")
        .insert(variantsData);
      if (vError) console.error("Variants insert error:", vError);
    } else {
      // Create a default variant
      const { error: vError } = await supabase
        .from("product_variants")
        .insert({
          product_id: product.id,
          sku: `${sku}-DEF`,
          strap_material: "Oystersteel",
          strap_color: "Silver",
          dial_color: "Black",
          price_adjustment: 0,
          inventory_quantity: 10,
          low_stock_threshold: 5,
          is_active: true,
        });
      if (vError) console.error("Default variant insert error:", vError);
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("POST Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT update product
export async function PUT(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const body = await request.json();
    const {
      id,
      name,
      brand_id,
      custom_brand_name,
      category_id,
      base_price,
      description,
      imageUrl,
      images, // array of { url, color, is_primary, display_order }
      variants, // array of { id, strap_material, strap_color, dial_color, inventory_quantity }
      movement_type,
      case_size_mm,
      case_material,
      glass_type,
      water_resistance_m,
      dial_color,
      strap_material,
      strap_color,
      gender,
      weight_grams,
      short_description,
      compare_at_price,
      is_active,
      is_new,
      is_featured,
    } = body;

    // Support a lightweight status-only toggle (e.g. restoring soft-deleted products).
    if (id && "is_active" in body && !("name" in body)) {
      console.log("[PUT] Restore/archive toggle for product:", id, "is_active:", is_active);
      const { error: activeError } = await supabase
        .from("products")
        .update({ is_active: Boolean(is_active) })
        .eq("id", id);
      if (activeError) {
        console.error("[PUT] Toggle error:", activeError);
        return NextResponse.json({ error: activeError.message }, { status: 500 });
      }
      return NextResponse.json({ success: true });
    }

    if (!id || !name || !brand_id || !base_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let finalBrandId = brand_id;
    if (brand_id === "custom") {
      if (!custom_brand_name || !custom_brand_name.trim()) {
        return NextResponse.json({ error: "Brand name is required for custom brand selection" }, { status: 400 });
      }
      const cleanBrandName = custom_brand_name.trim();
      const { data: existingBrand } = await supabase
        .from("brands")
        .select("id")
        .ilike("name", cleanBrandName)
        .maybeSingle();

      if (existingBrand) {
        finalBrandId = existingBrand.id;
      } else {
        const brandSlug = cleanBrandName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
        const { data: newBrand, error: nbError } = await supabase
          .from("brands")
          .insert({ name: cleanBrandName, slug: brandSlug })
          .select()
          .single();

        if (nbError || !newBrand) {
          console.error("Error creating new brand:", nbError);
          return NextResponse.json({ error: "Failed to create new brand" }, { status: 500 });
        }
        finalBrandId = newBrand.id;
      }
    }

    // Update Product
    const { error: pError } = await supabase
      .from("products")
      .update({
        name,
        brand_id: finalBrandId,
        category_id: category_id || null,
        base_price: parseFloat(base_price),
        description: description || "",
        updated_at: new Date().toISOString(),
        movement_type: movement_type || null,
        case_size_mm: case_size_mm ? parseFloat(case_size_mm) : null,
        case_material: case_material || null,
        glass_type: glass_type || null,
        water_resistance_m: water_resistance_m ? parseInt(water_resistance_m) : null,
        dial_color: dial_color || null,
        strap_material: strap_material || null,
        strap_color: strap_color || null,
        gender: gender || null,
        weight_grams: weight_grams ? parseFloat(weight_grams) : null,
        short_description: short_description || null,
        compare_at_price: compare_at_price ? parseFloat(compare_at_price) : null,
        is_active: is_active !== undefined ? is_active : true,
        is_new: is_new !== undefined ? Boolean(is_new) : true,
        is_featured: is_featured !== undefined ? Boolean(is_featured) : false,
      })
      .eq("id", id);

    if (pError) {
      console.error("Product update error:", pError);
      return NextResponse.json({ error: pError.message || "Failed to update product" }, { status: 500 });
    }

    // Update Images
    if (images && Array.isArray(images)) {
      // Delete existing images first
      await supabase
        .from("product_images")
        .delete()
        .eq("product_id", id);

      if (images.length > 0) {
        const imagesData = images.map((img: any, idx: number) => ({
          product_id: id,
          url: img.url,
          alt_text: img.color ? `[Color:${img.color}]${img.alt_text || name}` : (img.alt_text || name),
          is_primary: !!img.is_primary,
          display_order: img.display_order !== undefined ? img.display_order : idx,
        }));
        const { error: imgError } = await supabase
          .from("product_images")
          .insert(imagesData);
        if (imgError) console.error("Images update error:", imgError);
      }
    } else if (imageUrl) {
      await supabase
        .from("product_images")
        .delete()
        .eq("product_id", id);

      await supabase
        .from("product_images")
        .insert({
          product_id: id,
          url: imageUrl,
          alt_text: name,
          is_primary: true,
          display_order: 0,
        });
    }

    // Update / Upsert Variants
    if (variants && variants.length > 0) {
      for (const v of variants) {
        if (v.id) {
          await supabase
            .from("product_variants")
            .update({
              strap_material: v.strap_material,
              strap_color: v.strap_color,
              dial_color: v.dial_color,
              inventory_quantity: parseInt(v.inventory_quantity) || 0,
            })
            .eq("id", v.id);
        } else {
          const sku = "WTS-" + Math.floor(100000 + Math.random() * 900000);
          await supabase
            .from("product_variants")
            .insert({
              product_id: id,
              sku,
              strap_material: v.strap_material || "Steel",
              strap_color: v.strap_color || "Silver",
              dial_color: v.dial_color || "Black",
              price_adjustment: 0,
              inventory_quantity: parseInt(v.inventory_quantity) || 0,
              low_stock_threshold: 5,
              is_active: true,
            });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE product (soft delete to preserve order history)
export async function DELETE(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing ID parameter" }, { status: 400 });
    }

    // Delete temporary customer data (safe to cascade)
    await supabase.from("cart_items").delete().eq("product_id", id);
    await supabase.from("wishlists").delete().eq("product_id", id);

    // Soft delete the main product record
    const { error } = await supabase
      .from("products")
      .update({ is_active: false })
      .eq("id", id);

    if (error) {
      console.error("Delete error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
