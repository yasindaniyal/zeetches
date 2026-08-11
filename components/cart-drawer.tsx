"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { Minus, Plus, ShoppingBag, Tag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const WHATSAPP_NUMBER = "923225441495 "; // Replace with your actual WhatsApp business number

function buildWhatsAppMessage(
  items: ReturnType<typeof useStore>["cart"]["items"],
  total: number,
  discount: number,
  couponCode: string | null,
) {
  const header = `🕐 *New Order from Zeetches*\n\n`;
  const itemLines = items
    .map((item) => {
      const price =
        item.product.base_price + (item.variant?.price_adjustment || 0);
      const variantInfo = item.variant
        ? `  • Variant: ${item.variant.strap_material} / ${item.variant.strap_color}`
        : "";
      return [
        `*${item.product.name}* (x${item.quantity})`,
        `  • Brand: ${item.product.brand.name}`,
        variantInfo,
        item.product.sku ? `  • SKU: ${item.product.sku}` : "",
        item.product.movement_type
          ? `  • Movement: ${item.product.movement_type}`
          : "",
        item.product.case_size_mm
          ? `  • Case: ${item.product.case_size_mm}mm`
          : "",
        `  • Price: ${formatPrice(price * item.quantity)}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  const subtotal = items.reduce(
    (s, i) =>
      s +
      (i.product.base_price + (i.variant?.price_adjustment || 0)) * i.quantity,
    0,
  );
  const shipping = subtotal >= 5000 ? 0 : 200;

  const summary = [
    `\n\n💰 *Order Summary*`,
    `Subtotal: ${formatPrice(subtotal)}`,
    discount > 0 ? `Discount (${couponCode}): -${formatPrice(discount)}` : "",
    `Shipping: ${shipping === 0 ? "Free" : formatPrice(shipping)}`,
    `*Total: ${formatPrice(total + shipping)}*`,
  ]
    .filter(Boolean)
    .join("\n");

  return encodeURIComponent(
    `${header}${itemLines}${summary}\n\nPlease confirm my order. Thank you!`,
  );
}

export function CartDrawer() {
  const {
    cart,
    toggleCart,
    removeFromCart,
    updateCartQuantity,
    applyCoupon,
    cartTotal,
    cartSubtotal,
    clearCart,
  } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [couponMessage, setCouponMessage] = useState("");

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponStatus("loading");
    const result = await applyCoupon(couponInput.trim());
    setCouponStatus(result.valid ? "success" : "error");
    setCouponMessage(result.message);
    if (result.valid) setCouponInput("");
  };

  const shipping = cartSubtotal >= 5000 ? 0 : 200;
  const whatsappMsg = buildWhatsAppMessage(
    cart.items,
    cartTotal,
    cart.discount,
    cart.couponCode,
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`;

  return (
    <>
      {/* Backdrop */}
      {cart.isOpen && (
        <div
          className="fixed inset-0 bg-charcoal/30 backdrop-blur-sm z-50"
          onClick={toggleCart}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-full max-w-md bg-background z-50 shadow-2xl transition-transform duration-500 ease-out",
          cart.isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5" />
              <h2 className="font-display text-xl tracking-wide">Your Cart</h2>
              {cart.items.length > 0 && (
                <span className="text-sm text-muted-foreground">
                  ({cart.items.length} items)
                </span>
              )}
            </div>
            <button
              onClick={toggleCart}
              className="p-2 hover:bg-secondary rounded-full transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          {cart.items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mb-6">
                <ShoppingBag className="w-10 h-10 text-muted-foreground" />
              </div>
              <p className="text-lg font-light mb-2">Your cart is empty</p>
              <p className="text-sm text-muted-foreground mb-6">
                Discover exceptional timepieces from the world&apos;s finest
                watchmakers.
              </p>
              <Button onClick={toggleCart} asChild className="btn-luxury">
                <Link href="/collections">Explore Collection</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.items.map((item) => {
                  const price =
                    item.product.base_price +
                    (item.variant?.price_adjustment || 0);
                  const primaryImage =
                    item.product.images.find((img) => img.is_primary) ||
                    item.product.images[0];

                  return (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-4"
                    >
                      {/* Image */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        onClick={toggleCart}
                      >
                        <div className="relative w-24 h-24 bg-secondary/30 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={primaryImage?.url || "/watch-placeholder.jpg"}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={toggleCart}
                        >
                          <p className="text-xs tracking-widest uppercase text-muted-foreground mb-1">
                            {item.product.brand.name}
                          </p>
                          <h3 className="font-display text-base truncate hover:text-gold transition-colors">
                            {item.product.name}
                          </h3>
                        </Link>

                        {item.variant && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.variant.strap_material},{" "}
                            {item.variant.strap_color}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-3">
                          {/* Quantity */}
                          <div className="flex items-center border border-border rounded-md">
                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity - 1,
                                )
                              }
                              className="p-2 hover:bg-secondary transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-10 text-center text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity + 1,
                                )
                              }
                              className="p-2 hover:bg-secondary transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Price */}
                          <p className="text-sm font-light">
                            {formatPrice(price * item.quantity)}
                          </p>
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() =>
                          removeFromCart(item.productId, item.variantId)
                        }
                        className="p-2 hover:bg-secondary rounded-full transition-colors self-start"
                        aria-label="Remove item"
                      >
                        <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="border-t border-border p-6 space-y-4">
                {/* Promo Code */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Promo code"
                      value={couponInput}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      className="pl-10"
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleApplyCoupon}
                    disabled={couponStatus === "loading" || !couponInput.trim()}
                  >
                    Apply
                  </Button>
                </div>

                {couponMessage && (
                  <p
                    className={cn(
                      "text-xs",
                      couponStatus === "success"
                        ? "text-green-600"
                        : "text-destructive",
                    )}
                  >
                    {couponMessage}
                  </p>
                )}

                {cart.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Discount Applied ({cart.couponCode})
                    </span>
                    <span className="text-green-600">
                      -{formatPrice(cart.discount)}
                    </span>
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {shipping === 0 ? "Free" : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="luxury-divider my-4" />
                  <div className="flex justify-between text-base font-light">
                    <span>Total</span>
                    <span className="font-display text-lg">
                      {formatPrice(cartTotal + shipping)}
                    </span>
                  </div>
                </div>

                {cartSubtotal < 5000 && (
                  <p className="text-xs text-muted-foreground text-center">
                    Add {formatPrice(5000 - cartSubtotal)} more for free
                    shipping
                  </p>
                )}

                {/* Actions */}
                <div className="space-y-3 pt-2">
                  {/* WhatsApp Order Button — Primary */}
                  {/* <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 text-sm shadow-lg hover:shadow-[#25D366]/30"
                    onClick={toggleCart}
                  >
                    <MessageCircle className="w-5 h-5" />
                    Order via WhatsApp
                  </a> */}

                  {/* Checkout Link — fills address form first */}
                  <Button
                    asChild
                    className="w-full"
                    variant="outline"
                    size="lg"
                  >
                    <Link href="/checkout" onClick={toggleCart}>
                      Fill Delivery Details
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
