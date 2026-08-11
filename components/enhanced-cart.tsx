// @ts-nocheck
"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { Heart, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function EnhancedCart() {
  const cartItems = useStore((state) => state.cartItems);
  const removeFromCart = useStore((state) => state.removeFromCart);
  const updateQuantity = useStore((state) => state.updateQuantity);
  const [wishlisted, setWishlisted] = useState<string[]>([]);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            Your Cart is Empty
          </h2>
          <p className="text-slate-400 mb-6">
            Explore our collection and add your favorite watches.
          </p>
        </div>
        <Button
          asChild
          className="bg-gold hover:bg-yellow-400 text-black font-semibold px-8 py-3"
        >
          <Link href="/collections">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <div className="space-y-6">
      {/* Cart Items */}
      <div className="space-y-3">
        {cartItems.map((item) => (
          <div
            key={item.id}
            className="group bg-slate-900/50 border border-slate-700 rounded-lg p-4 hover:border-gold/50 transition-all duration-300 hover:shadow-lg hover:shadow-gold/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Image */}
              <div className="md:col-span-2">
                <div className="relative h-24 w-24 rounded-lg overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 group-hover:shadow-lg group-hover:shadow-gold/20 transition-all">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="md:col-span-4 space-y-1">
                <h3 className="font-semibold text-white group-hover:text-gold transition-colors">
                  {item.name}
                </h3>
                <p className="text-sm text-slate-400">
                  {formatPrice(item.price)}
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg p-1">
                  <button
                    onClick={() =>
                      updateQuantity(item.id, Math.max(1, item.quantity - 1))
                    }
                    className="p-1 text-gold hover:bg-gold/10 rounded transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-white font-semibold w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1 text-gold hover:bg-gold/10 rounded transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="md:col-span-2 text-right">
                <div className="text-xl font-bold text-gold">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>

              {/* Actions */}
              <div className="md:col-span-2 flex gap-2 justify-end">
                <button
                  onClick={() =>
                    setWishlisted((prev) =>
                      prev.includes(item.id)
                        ? prev.filter((id) => id !== item.id)
                        : [...prev, item.id],
                    )
                  }
                  className="p-2 text-slate-400 hover:text-gold hover:bg-gold/10 rounded-lg transition-all"
                >
                  <Heart
                    className={cn(
                      "h-5 w-5",
                      wishlisted.includes(item.id) && "fill-current text-gold",
                    )}
                  />
                </button>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator className="bg-slate-700" />

      {/* Summary */}
      <div className="bg-gradient-to-br from-slate-900/50 to-slate-950/50 border border-slate-700 rounded-lg p-6 space-y-4">
        <div className="flex justify-between items-center text-slate-300">
          <span>Subtotal</span>
          <span className="text-white font-semibold">
            {formatPrice(subtotal)}
          </span>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>Tax (8%)</span>
          <span className="text-white font-semibold">
            {formatPrice(tax)}
          </span>
        </div>

        <Separator className="bg-slate-700" />

        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-white">Total</span>
          <span className="text-3xl font-bold text-gold">
            {formatPrice(total)}
          </span>
        </div>

        <p className="text-xs text-slate-400 text-center pt-2">
          Free shipping on orders over {formatPrice(5000)}
        </p>
      </div>

      {/* Checkout Button */}
      <Button
        asChild
        className="w-full bg-gold hover:bg-yellow-400 text-black font-bold py-6 rounded-lg text-lg transition-all hover:shadow-lg hover:shadow-gold/50"
      >
        <Link href="/checkout">Proceed to Checkout</Link>
      </Button>

      <Button
        asChild
        variant="outline"
        className="w-full border-slate-600 text-slate-300 hover:bg-slate-800/50 font-semibold py-3 rounded-lg transition-all"
      >
        <Link href="/collections">Continue Shopping</Link>
      </Button>
    </div>
  );
}
