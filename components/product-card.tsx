"use client";

import { useState } from "react";

import type { ProductWithRelations } from "@/lib/database.types";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ProductCardProps {
  product: ProductWithRelations;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const router = useRouter();
  const primaryImage =
    product.images.find((img) => img.is_primary) || product.images[0];
  const defaultVariant = product.variants[0];
  const isInWishlistNow = isInWishlist(product.id);


  const discount = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.base_price) /
          product.compare_at_price) *
          100,
      )
    : 0;

  return (
    <div
      className="product-card group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="product-image-container">
          {/* Primary Image */}
          <div className="relative w-full h-full">
            <Image
              src={
                imageError
                  ? "/watch-placeholder.jpg"
                  : primaryImage?.url || "/watch-placeholder.jpg"
              }
              alt={primaryImage?.alt_text || product.name}
              fill
              className="product-image object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              priority={priority}
              onError={() => setImageError(true)}
            />
          </div>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.is_new && (
              <span className="px-3 py-1.5 bg-charcoal text-white text-[10px] tracking-widest uppercase">
                New
              </span>
            )}
            {discount > 0 && (
              <span className="px-3 py-1.5 bg-gold text-white text-[10px] tracking-widest uppercase">
                -{discount}%
              </span>
            )}
          </div>

          {/* Hover Actions */}
          <div
            className={cn(
              "absolute inset-0 bg-charcoal/50 flex items-center justify-center gap-3 transition-opacity duration-300",
              isHovered ? "opacity-100" : "opacity-0",
            )}
          >
            <button
              onClick={(e) => {
                e.preventDefault();
                addToCart(product, defaultVariant);
              }}
              className="w-12 h-12 bg-white/90 text-neutral-900 rounded-full flex items-center justify-center hover:bg-gold hover:text-white transition-colors shadow-lg hover-scale"
              aria-label="Add to cart"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                router.push(`/products/${product.slug}`);
              }}
              className="w-12 h-12 bg-white/90 text-neutral-900 rounded-full flex items-center justify-center hover:bg-gold hover:text-white transition-colors shadow-lg hover-scale"
              aria-label="View details"
            >
              <Eye className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleWishlist(product.id);
              }}
              className={cn(
                "w-12 h-12 bg-white/90 text-neutral-900 rounded-full flex items-center justify-center hover:bg-gold hover:text-white transition-colors shadow-lg hover-scale",
                isInWishlistNow && "bg-gold text-white",
              )}
              aria-label={
                isInWishlistNow ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                className={cn("w-5 h-5", isInWishlistNow && "fill-current")}
              />
            </button>
          </div>
          <style jsx>{`
            .hover-scale {
              animation: scaleIn 0.3s ease-out;
            }
            @keyframes scaleIn {
              from {
                transform: scale(0.8);
                opacity: 0;
              }
              to {
                transform: scale(1);
                opacity: 1;
              }
            }
          `}</style>
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4 lg:p-6">
        <Link href={`/products/${product.slug}`} className="block">
          {/* Brand */}
          <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">
            {product.brand.name}
          </p>

          {/* Name */}
          <h3 className="font-display text-lg mb-2 group-hover:text-gold transition-colors">
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "text-lg font-light",
                product.compare_at_price && "text-gold",
              )}
            >
              {formatPrice(product.base_price)}
            </span>
            {product.compare_at_price && (
              <span className="text-muted-foreground line-through text-sm">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
          </div>

          {/* Stock Status */}
          {defaultVariant && (
            <p
              className={cn(
                "text-xs mt-2 tracking-wide",
                defaultVariant.inventory_quantity > 0
                  ? defaultVariant.inventory_quantity <=
                    defaultVariant.low_stock_threshold
                    ? "text-gold-dark"
                    : "text-muted-foreground"
                  : "text-destructive",
              )}
            >
              {defaultVariant.inventory_quantity > 0
                ? defaultVariant.inventory_quantity <=
                  defaultVariant.low_stock_threshold
                  ? "Only a few left"
                  : "In Stock"
                : "Out of Stock"}
            </p>
          )}
        </Link>
      </div>
    </div>
  );
}
