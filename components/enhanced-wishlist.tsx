"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eye, Heart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
  slug: string;
}

interface EnhancedWishlistProps {
  items?: WishlistItem[];
}

export function EnhancedWishlist({ items = [] }: EnhancedWishlistProps) {
  // Legacy component - not wired to an active route
  const addToCartNoop = (_: unknown) => {};
  const [wishlisted, setWishlisted] = React.useState<Set<string>>(
    new Set(items.map((item) => item.id)),
  );

  if (items.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-6">
        <Heart className="h-16 w-16 text-gold/30" />
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            Your Wishlist is Empty
          </h2>
          <p className="text-slate-400">
            Save your favorite watches to view them later.
          </p>
        </div>
        <Button
          asChild
          className="bg-gold hover:bg-yellow-400 text-black font-semibold px-8 py-3"
        >
          <Link href="/collections">Browse Watches</Link>
        </Button>
      </div>
    );
  }

  const handleRemove = (id: string) => {
    setWishlisted((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">My Wishlist</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "group relative rounded-lg overflow-hidden bg-slate-900/50 border transition-all duration-300",
              wishlisted.has(item.id)
                ? "border-gold/50 shadow-lg shadow-gold/20"
                : "border-slate-700 hover:border-gold/50",
            )}
          >
            {/* Image */}
            <div className="relative h-64 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-300"
              />

              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Button
                  size="icon"
                  className="rounded-full bg-gold hover:bg-yellow-400 text-black transition-all hover:scale-110 shadow-lg"
                  onClick={() =>
                    addToCartNoop({
                      id: item.id,
                      name: item.name,
                      price: item.price,
                      image: item.image,
                      quantity: 1,
                    })
                  }
                >
                  +
                </Button>
                <Button
                  size="icon"
                  className="rounded-full bg-white/20 hover:bg-white/30 text-white transition-all hover:scale-110 shadow-lg"
                  asChild
                >
                  <Link href={`/products/${item.slug}`}>
                    <Eye className="h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  size="icon"
                  className="rounded-full bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 transition-all hover:scale-110 shadow-lg"
                  onClick={() => handleRemove(item.id)}
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="text-sm font-semibold text-white group-hover:text-gold transition-colors line-clamp-2 mb-2">
                {item.name}
              </h3>

              <div className="flex items-center justify-between pt-3 border-t border-slate-700">
                <div className="text-lg font-bold text-gold">
                  ${item.price.toLocaleString()}
                </div>
                <Button
                  size="sm"
                  className="bg-gold hover:bg-yellow-400 text-black font-semibold rounded-lg transition-all hover:scale-105"
                  onClick={() =>
                    addToCartNoop({
                      id: item.id,
                      name: item.name,
                      price: item.price,
                      image: item.image,
                      quantity: 1,
                    })
                  }
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Badge */}
            {wishlisted.has(item.id) && (
              <div className="absolute top-3 right-3">
                <Heart className="h-6 w-6 fill-gold text-gold animate-pulse" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
