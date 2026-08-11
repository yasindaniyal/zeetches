"use client";

import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { Heart, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen">
        <div className="luxury-container py-12">
          <div className="text-center mb-12">
            <p className="luxury-text mb-3">Your Selection</p>
            <h1 className="font-display text-4xl">Wishlist</h1>
            <p className="text-muted-foreground mt-3">
              {wishlist.items.length}{" "}
              {wishlist.items.length === 1 ? "timepiece" : "timepieces"} saved
            </p>
          </div>

          {wishlist.items.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="font-display text-2xl mb-4">
                Your wishlist is empty
              </h2>
              <p className="text-muted-foreground mb-8">
                Start adding timepieces to your collection.
              </p>
              <Button asChild className="btn-luxury">
                <Link href="/collections">Explore Collection</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlist.items.map((productId) => (
                <div key={productId} className="product-card group">
                  <WishlistProductCard
                    productId={productId}
                    onRemove={() => toggleWishlist(productId)}
                    onAddToCart={() => {
                      setSelectedProduct(productId);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function WishlistProductCard({
  productId,
  onRemove,
  onAddToCart,
}: {
  productId: string;
  onRemove: () => void;
  onAddToCart: () => void;
}) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useStore();

  useState(() => {
    fetchProduct();
  });

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${productId}`);
      if (!res.ok) {
        setProduct(null);
        onRemove();
        return;
      }
      const data = await res.json();
      setProduct(data);
    } catch (err) {
      console.error("Failed to fetch product");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="product-image-container">
        <div className="w-full h-full skeleton-shimmer" />
      </div>
    );
  }

  if (!product) return null;

  const primaryImage =
    product.images.find((img: any) => img.is_primary) || product.images[0];
  const defaultVariant = product.variants[0];

  return (
    <>
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="product-image-container">
          <Image
            src={primaryImage?.url || "/watch-placeholder.jpg"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
          />
          {/* Remove Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              onRemove();
            }}
            className="absolute top-4 right-4 w-8 h-8 bg-white/95 text-neutral-900 border border-neutral-200/50 dark:bg-neutral-800/95 dark:text-neutral-100 dark:border-neutral-700/50 rounded-full flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-500 dark:hover:text-red-400 transition-colors shadow-lg z-10"
            aria-label="Remove from wishlist"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <p className="text-xs tracking-widest uppercase text-muted-foreground mb-1">
            {product.brand?.name}
          </p>
          <h3 className="font-display text-base mb-2 group-hover:text-gold transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center justify-between">
          <span className="font-light">{formatPrice(product.base_price)}</span>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              addToCart(product, defaultVariant);
              onRemove();
            }}
            className="h-8 text-xs"
          >
            <ShoppingBag className="w-3 h-3 mr-1" />
            Add to Cart
          </Button>
        </div>
      </div>
    </>
  );
}
