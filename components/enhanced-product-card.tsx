"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eye, Heart, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface EnhancedProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  rating?: number;
  reviews?: number;
  badge?: string;
  isNew?: boolean;
  isFeatured?: boolean;
  slug: string;
}

export function EnhancedProductCard({
  id,
  name,
  price,
  image,
  rating = 4.8,
  reviews = 128,
  badge,
  isNew = false,
  isFeatured = false,
  slug,
}: EnhancedProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // No-op: this enhanced card is display-only and is not wired to the real store
  const handleAddToCart = () => {};

  return (
    <div className="group relative h-full">
      <Link href={`/products/${slug}`}>
        <div
          className={cn(
            "relative overflow-hidden rounded-lg bg-slate-900 transition-all duration-500",
            isFeatured && "ring-2 ring-gold/50",
            isHovered && "shadow-2xl shadow-gold/20",
          )}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Container */}
          <div className="relative h-64 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
            <Image
              src={image}
              alt={name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {isNew && (
                <span className="inline-flex bg-gold text-black px-3 py-1 rounded-full text-xs font-bold tracking-widest">
                  NEW ARRIVAL
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex bg-gradient-to-r from-gold to-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
                  FEATURED
                </span>
              )}
              {badge && (
                <span className="inline-flex bg-rose-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  {badge}
                </span>
              )}
            </div>

            {/* Overlay Actions */}
            <div
              className={cn(
                "absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center gap-3 transition-opacity duration-300",
                isHovered ? "opacity-100" : "opacity-0",
              )}
            >
              <Button
                size="icon"
                className="rounded-full bg-gold hover:bg-yellow-400 text-black transition-all hover:scale-110 shadow-lg"
                onClick={(e) => {
                  e.preventDefault();
                  handleAddToCart();
                }}
              >
                <ShoppingCart className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="rounded-full border-gold text-gold hover:bg-gold/10 transition-all hover:scale-110 shadow-lg"
                onClick={(e) => {
                  e.preventDefault();
                  setIsWishlisted(!isWishlisted);
                }}
              >
                <Heart
                  className={cn("h-5 w-5", isWishlisted && "fill-current")}
                />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="rounded-full border-white/30 text-white hover:bg-white/10 transition-all hover:scale-110 shadow-lg"
                asChild
              >
                <Link href={`/products/${slug}`}>
                  <Eye className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Title */}
            <h3 className="text-sm font-semibold text-white group-hover:text-gold transition-colors line-clamp-2 mb-2">
              {name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-3.5 w-3.5",
                      i < Math.floor(rating)
                        ? "fill-gold text-gold"
                        : "text-slate-600",
                    )}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400">({reviews})</span>
            </div>

            {/* Price and CTA */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-700">
              <div className="text-lg font-bold text-gold">
                ${price.toLocaleString()}
              </div>
              <Button
                size="sm"
                className="bg-gold hover:bg-yellow-400 text-black font-semibold rounded-lg transition-all hover:scale-105 shadow-md"
                onClick={(e) => {
                  e.preventDefault();
                  handleAddToCart();
                }}
              >
                Add
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
