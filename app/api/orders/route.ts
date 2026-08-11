import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const adminSupabase = createAdminClient();

    // 1. Get current user if logged in (optional — guests allowed)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // 2. Parse request body
    const body = await req.json();
    const {
      addressForm,
      shippingMethod,
      paymentMethod,
      couponCode,
      notes,
      guestCart, // array of { productId, variantId, quantity } sent from client for guests
    } = body;

    // Validate shipping info
    if (
      !addressForm ||
      !addressForm.firstName ||
      !addressForm.lastName ||
      !addressForm.email ||
      !addressForm.phone ||
      !addressForm.street ||
      !addressForm.city ||
      !addressForm.province
    ) {
      return NextResponse.json(
        { error: "Incomplete shipping address information." },
        { status: 400 },
      );
    }

    // 3. Resolve cart items
    // Logged-in users: fetch from DB cart. Guests: use guestCart from client body.
    let cartItems: any[] = [];

    if (user) {
      const { data: dbCart, error: cartError } = await supabase
        .from("cart_items")
        .select(
          `
          quantity,
          product_id,
          variant_id,
          product:products(*),
          variant:product_variants(*)
        `,
        )
        .eq("user_id", user.id);

      if (cartError || !dbCart || dbCart.length === 0) {
        return NextResponse.json(
          { error: "Your cart is empty." },
          { status: 400 },
        );
      }
      cartItems = dbCart;
    } else {
      // Guest: resolve product/variant details from IDs sent by client
      if (!guestCart || !Array.isArray(guestCart) || guestCart.length === 0) {
        return NextResponse.json(
          { error: "Your cart is empty." },
          { status: 400 },
        );
      }

      for (const item of guestCart) {
        const { data: product } = await adminSupabase
          .from("products")
          .select("*")
          .eq("id", item.productId)
          .single();

        const { data: variant } = item.variantId
          ? await adminSupabase
              .from("product_variants")
              .select("*")
              .eq("id", item.variantId)
              .single()
          : { data: null };

        if (product) {
          cartItems.push({
            quantity: item.quantity,
            product_id: item.productId,
            variant_id: item.variantId || null,
            product,
            variant,
          });
        }
      }

      if (cartItems.length === 0) {
        return NextResponse.json(
          { error: "No valid products in cart." },
          { status: 400 },
        );
      }
    }

    // 4. Calculate pricing securely on the server
    let subtotal = 0;
    for (const item of cartItems) {
      const product = item.product as any;
      const variant = item.variant as any;

      if (!product || !product.is_active) {
        return NextResponse.json(
          {
            error: `Product ${product?.name || "Unknown"} is no longer available.`,
          },
          { status: 400 },
        );
      }

      const priceAdjustment = variant?.price_adjustment
        ? Number(variant.price_adjustment)
        : 0;
      subtotal +=
        (Number(product.base_price) + priceAdjustment) * item.quantity;
    }

    // Handle coupon
    let discount = 0;
    let couponId = null;
    if (couponCode) {
      const { data: coupon } = await adminSupabase
        .from("coupons")
        .select("*")
        .eq("code", couponCode.toUpperCase())
        .eq("is_active", true)
        .single();

      if (coupon) {
        const now = new Date();
        if (
          now >= new Date(coupon.valid_from) &&
          now <= new Date(coupon.valid_until) &&
          (!coupon.usage_limit || coupon.used_count < coupon.usage_limit) &&
          subtotal >= Number(coupon.minimum_order_value)
        ) {
          couponId = coupon.id;
          if (coupon.discount_type === "percentage") {
            discount = subtotal * (Number(coupon.discount_value) / 100);
            if (coupon.maximum_discount) {
              discount = Math.min(discount, Number(coupon.maximum_discount));
            }
          } else {
            discount = Number(coupon.discount_value);
          }
        }
      }
    }

    const shippingCost =
      shippingMethod === "express" ? 700 : subtotal >= 5000 ? 0 : 200;
    const tax = 0;
    const total = subtotal - discount + shippingCost + tax;

    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900,
    )}`;

    const shippingAddressJson = {
      recipient_name: `${addressForm.firstName} ${addressForm.lastName}`,
      phone: addressForm.phone,
      street_address: addressForm.street,
      apartment: addressForm.apartment || "",
      city: addressForm.city,
      province: addressForm.province,
      postal_code: addressForm.postalCode || "",
      country: "Pakistan",
      firstName: addressForm.firstName,
      lastName: addressForm.lastName,
      street: addressForm.street,
      postalCode: addressForm.postalCode || "",
      email: addressForm.email,
    };

    // 5. Insert order — user_id is null for guests (requires DB migration below)
    const { data: order, error: orderInsertError } = await adminSupabase
      .from("orders")
      .insert({
        user_id: user?.id ?? null,
        order_number: orderNumber,
        status: "pending",
        subtotal,
        discount,
        shipping_cost: shippingCost,
        tax,
        total,
        coupon_id: couponId,
        shipping_address: shippingAddressJson,
        billing_address: shippingAddressJson,
        payment_method: paymentMethod,
        payment_status: "pending",
        notes: notes || "",
      })
      .select()
      .single();

    if (orderInsertError || !order) {
      console.error("Order insertion error:", orderInsertError);
      return NextResponse.json(
        { error: "Failed to place order. Database error." },
        { status: 500 },
      );
    }

    // 6. Create order items and reserve inventory
    const orderItemsToInsert: any[] = [];
    const reservedItems: any[] = [];

    try {
      for (const item of cartItems) {
        const product = item.product as any;
        const variant = item.variant as any;
        const priceAdjustment = variant?.price_adjustment
          ? Number(variant.price_adjustment)
          : 0;
        const unitPrice = Number(product.base_price) + priceAdjustment;

        if (variant?.id) {
          const { data: reserveSuccess, error: reserveError } =
            await adminSupabase.rpc("reserve_inventory", {
              p_variant_id: variant.id,
              p_quantity: item.quantity,
              p_order_id: order.id,
            });

          if (reserveError || !reserveSuccess) {
            throw new Error(`Insufficient inventory for ${product.name}.`);
          }

          reservedItems.push({
            variantId: variant.id,
            quantity: item.quantity,
          });
        }

        orderItemsToInsert.push({
          order_id: order.id,
          product_id: product.id,
          variant_id: variant?.id || null,
          product_name: product.name,
          variant_info: variant
            ? {
                sku: variant.sku,
                strap_material: variant.strap_material || "",
                strap_color: variant.strap_color || "",
                dial_color: variant.dial_color || "",
              }
            : null,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: unitPrice * item.quantity,
        });
      }

      const { error: itemsError } = await adminSupabase
        .from("order_items")
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      if (couponId) {
        const { data: currentCoupon } = await adminSupabase
          .from("coupons")
          .select("used_count")
          .eq("id", couponId)
          .single();

        if (currentCoupon) {
          await adminSupabase
            .from("coupons")
            .update({ used_count: (currentCoupon.used_count || 0) + 1 })
            .eq("id", couponId);
        }
      }
    } catch (checkoutFlowError: any) {
      console.error(
        "Checkout transaction failed, rolling back:",
        checkoutFlowError,
      );

      for (const res of reservedItems) {
        await adminSupabase.rpc("release_inventory", {
          p_variant_id: res.variantId,
          p_quantity: res.quantity,
          p_order_id: order.id,
        });
      }

      await adminSupabase.from("orders").delete().eq("id", order.id);

      return NextResponse.json(
        { error: checkoutFlowError.message || "Failed to reserve stock." },
        { status: 400 },
      );
    }

    // 7. Clear DB cart for logged-in users
    if (user) {
      await supabase.from("cart_items").delete().eq("user_id", user.id);
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      total: order.total,
    });
  } catch (error: any) {
    console.error("Checkout API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}
