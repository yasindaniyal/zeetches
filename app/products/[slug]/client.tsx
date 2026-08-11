"use client";

import { Button } from "@/components/ui/button";
import type { ProductWithRelations } from "@/lib/database.types";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Shield,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface ProductDetailClientProps {
  product: ProductWithRelations;
}

const renderSpecification = (
  label: string,
  value: string | number | null | undefined,
) => {
  if (!value) return null;
  return (
    <div className="flex justify-between py-3 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
};

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0] || null,
  );
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [expandedSection, setExpandedSection] = useState<string | null>(
    "specs",
  );
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedVariant) return;
    const matchColor = (colorName: string | null | undefined) => {
      if (!colorName) return -1;
      return product.images.findIndex((img) => {
        const alt = img.alt_text || "";
        return alt.toLowerCase().includes(`[color:${colorName.toLowerCase()}]`);
      });
    };

    let foundIndex = matchColor(selectedVariant.dial_color);
    if (foundIndex === -1) {
      foundIndex = matchColor(selectedVariant.strap_color);
    }

    if (foundIndex !== -1) {
      setSelectedImageIndex(foundIndex);
    }
  }, [selectedVariant, product.images]);

  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const isInWishlistNow = isInWishlist(product.id);
  const primaryImage = product.images[selectedImageIndex] || product.images[0];

  const discount = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.base_price) /
          product.compare_at_price) *
          100,
      )
    : 0;

  const finalPrice =
    product.base_price + (selectedVariant?.price_adjustment || 0);

  const handleAddToCart = async () => {
    await addToCart(product, selectedVariant, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const scrollToImage = (index: number) => {
    setSelectedImageIndex(
      Math.max(0, Math.min(index, product.images.length - 1)),
    );
  };

  const availableQuantity = selectedVariant
    ? Math.min(selectedVariant.inventory_quantity, 10)
    : 1;

  return (
    <div className="luxury-container py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="w-4 h-4" />
        <Link
          href="/collections"
          className="hover:text-foreground transition-colors"
        >
          Collections
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image with 3D Effect */}
          <div
            ref={imageContainerRef}
            className="relative aspect-square bg-gradient-to-b from-secondary/30 to-background rounded-lg overflow-hidden cursor-zoom-in group"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <div
              className="relative w-full h-full transition-transform duration-700 ease-out"
              style={{
                transform: isZoomed
                  ? "scale(2)"
                  : "perspective(1000px) rotateX(0deg) rotateY(0deg)",
                transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
              }}
            >
              <Image
                src={primaryImage?.url || "/watch-placeholder.jpg"}
                alt={primaryImage?.alt_text || product.name}
                fill
                className={cn(
                  "object-cover transition-all duration-500",
                  "group-hover:scale-105",
                )}
                priority
              />
            </div>

            {/* 3D Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={() => scrollToImage(selectedImageIndex - 1)}
                  disabled={selectedImageIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 text-neutral-900 border border-neutral-200/50 dark:bg-neutral-800/90 dark:text-neutral-50 dark:border-neutral-700/50 rounded-full flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-neutral-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => scrollToImage(selectedImageIndex + 1)}
                  disabled={selectedImageIndex === product.images.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 text-neutral-900 border border-neutral-200/50 dark:bg-neutral-800/90 dark:text-neutral-50 dark:border-neutral-700/50 rounded-full flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-neutral-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-4">
            {product.images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setSelectedImageIndex(index)}
                className={cn(
                  "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                  selectedImageIndex === index
                    ? "border-gold shadow-md"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image
                  src={image.url}
                  alt={image.alt_text || `${product.name} - ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          {/* Brand */}
          <span className="luxury-text inline-block mb-3">
            {product.brand.name}
          </span>

          {/* Title */}
          <h1 className="font-display text-3xl md:text-4xl mb-4">
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex items-baseline gap-4 mb-6">
            <span
              className={cn(
                "font-display text-3xl",
                product.compare_at_price && "text-gold",
              )}
            >
              {formatPrice(finalPrice)}
            </span>
            {product.compare_at_price && (
              <span className="text-xl text-muted-foreground line-through">
                {formatPrice(
                  product.compare_at_price +
                    (selectedVariant?.price_adjustment || 0),
                )}
              </span>
            )}
            {discount > 0 && (
              <span className="px-3 py-1 bg-gold/10 text-gold text-sm rounded">
                Save {discount}%
              </span>
            )}
          </div>

          {/* Short Description */}
          {product.short_description && (
            <p className="text-muted-foreground mb-8 leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Variant Selection */}
          {product.variants.length > 1 && (
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-3">
                Select Variant
              </p>
              <div className="grid grid-cols-2 gap-3">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  const isOutOfStock = variant.inventory_quantity === 0;
                  return (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      disabled={isOutOfStock}
                      className={cn(
                        "p-4 border rounded-lg text-left transition-all",
                        isSelected
                          ? "border-gold bg-gold/5"
                          : "border-border hover:border-muted-foreground",
                        isOutOfStock && "opacity-50 cursor-not-allowed",
                      )}
                    >
                      <p className="text-sm font-light mb-1">
                        {variant.strap_material} - {variant.strap_color}
                      </p>
                      {variant.price_adjustment !== 0 && (
                        <p className="text-xs text-muted-foreground">
                          {variant.price_adjustment > 0 ? "+" : ""}
                          {formatPrice(variant.price_adjustment)}
                        </p>
                      )}
                      {isOutOfStock && (
                        <p className="text-xs text-destructive">Out of stock</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-3">Quantity</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-border rounded-md">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-secondary transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-16 text-center">{quantity}</span>
                <button
                  onClick={() =>
                    setQuantity(Math.min(availableQuantity, quantity + 1))
                  }
                  className="p-3 hover:bg-secondary transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Stock Status */}
              {selectedVariant && (
                <span
                  className={cn(
                    "text-sm",
                    selectedVariant.inventory_quantity > 0
                      ? selectedVariant.inventory_quantity <=
                        selectedVariant.low_stock_threshold
                        ? "text-gold-dark"
                        : "text-muted-foreground"
                      : "text-destructive",
                  )}
                >
                  {selectedVariant.inventory_quantity > 0
                    ? selectedVariant.inventory_quantity <=
                      selectedVariant.low_stock_threshold
                      ? `Only ${selectedVariant.inventory_quantity} left`
                      : "In Stock"
                    : "Out of Stock"}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mb-8">
            <Button
              onClick={handleAddToCart}
              disabled={
                !selectedVariant || selectedVariant.inventory_quantity === 0
              }
              className={cn(
                "flex-1 py-6 text-sm tracking-widest uppercase",
                addedToCart ? "bg-green-600 hover:bg-green-600" : "btn-gold",
              )}
            >
              {addedToCart ? (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => toggleWishlist(product.id)}
              className={cn(
                "px-6 py-6 border",
                isInWishlistNow && "border-gold bg-gold/5",
              )}
              aria-label={
                isInWishlistNow ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                className={cn(
                  "w-5 h-5",
                  isInWishlistNow && "fill-gold text-gold",
                )}
              />
            </Button>
          </div>

          {/* WhatsApp Order Button -> Redirects to fill delivery details first */}
          <button
            type="button"
            onClick={async () => {
              await addToCart(product, selectedVariant, quantity);
              router.push("/checkout");
            }}
            disabled={!selectedVariant || selectedVariant.inventory_quantity === 0}
            className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-300 text-sm tracking-wide mb-8 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageCircle className="w-5 h-5" />
            Order via WhatsApp
          </button>


          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 py-8 border-y border-border mb-8">
            <div className="text-center">
              <Truck className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Free Shipping</p>
              <p className="text-xs text-muted-foreground/60">
                On orders {formatPrice(500)}+
              </p>
            </div>
            <div className="text-center">
              <Shield className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">2-Year Warranty</p>
              <p className="text-xs text-muted-foreground/60">Full coverage</p>
            </div>
            <div className="text-center">
              <RefreshCw className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">30-Day Returns</p>
              <p className="text-xs text-muted-foreground/60">Hassle-free</p>
            </div>
          </div>

          {/* Collapsible Sections */}
          <div className="space-y-4">
            {/* Specifications */}
            <div className="border-b border-border">
              <button
                onClick={() =>
                  setExpandedSection(
                    expandedSection === "specs" ? null : "specs",
                  )
                }
                className="w-full flex items-center justify-between py-4"
              >
                <span className="luxury-text">Specifications</span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    expandedSection === "specs" && "rotate-180",
                  )}
                />
              </button>
              {expandedSection === "specs" && (
                <div className="pb-4 slide-up">
                  {renderSpecification("Movement", product.movement_type)}
                  {renderSpecification(
                    "Case Size",
                    product.case_size_mm ? `${product.case_size_mm}mm` : null,
                  )}
                  {renderSpecification("Case Material", product.case_material)}
                  {renderSpecification("Glass Type", product.glass_type)}
                  {renderSpecification(
                    "Water Resistance",
                    product.water_resistance_m
                      ? `${product.water_resistance_m}m`
                      : null,
                  )}
                  {renderSpecification("Dial Color", product.dial_color)}
                  {renderSpecification(
                    "Strap Material",
                    product.strap_material,
                  )}
                  {renderSpecification("Strap Color", product.strap_color)}
                  {renderSpecification("Gender", product.gender)}
                  {renderSpecification(
                    "Weight",
                    product.weight_grams ? `${product.weight_grams}g` : null,
                  )}
                </div>
              )}
            </div>

            {/* Features */}
            {product.functions && product.functions.length > 0 && (
              <div className="border-b border-border">
                <button
                  onClick={() =>
                    setExpandedSection(
                      expandedSection === "features" ? null : "features",
                    )
                  }
                  className="w-full flex items-center justify-between py-4"
                >
                  <span className="luxury-text">Functions</span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      expandedSection === "features" && "rotate-180",
                    )}
                  />
                </button>
                {expandedSection === "features" && (
                  <div className="pb-4 slide-up">
                    <div className="flex flex-wrap gap-2">
                      {product.functions.map((func, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-secondary/50 text-sm rounded"
                        >
                          {func}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Full Description */}
            {product.description && (
              <div className="border-b border-border">
                <button
                  onClick={() =>
                    setExpandedSection(
                      expandedSection === "description" ? null : "description",
                    )
                  }
                  className="w-full flex items-center justify-between py-4"
                >
                  <span className="luxury-text">About</span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      expandedSection === "description" && "rotate-180",
                    )}
                  />
                </button>
                {expandedSection === "description" && (
                  <div className="pb-4 slide-up">
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* SKU */}
          <p className="text-xs text-muted-foreground mt-6">
            SKU: {product.sku} {selectedVariant && `| ${selectedVariant.sku}`}
          </p>
        </div>
      </div>
    </div>
  );
}
