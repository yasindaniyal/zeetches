// @ts-nocheck
"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  Heart,
  RotateCcw,
  Share2,
  Shield,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";

const Product3DViewer = dynamic(
  () => import("./product-viewer-3d").then((mod) => mod.Product3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[400px] bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl flex items-center justify-center">
        <div className="text-center text-slate-400">
          <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm">Loading 3D Experience...</p>
        </div>
      </div>
    ),
  },
);

interface ProductDetailProps {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  specifications: Record<string, string>;
  features: string[];
  images?: string[];
}

export function ProductDetail({
  id,
  name,
  price,
  rating,
  reviews,
  image,
  description,
  specifications,
  features,
  images = [],
}: ProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(image);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const addToCart = useStore((state) => state.addToCart);

  const handleAddToCart = () => {
    addToCart({
      id,
      name,
      price,
      image: selectedImage,
      quantity,
    });
  };

  return (
    <div className="mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
        {/* Images Section */}
        <div className="space-y-4">
          {/* Main Image with 3D Viewer */}
          <div className="rounded-lg overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950 p-4">
            <div className="aspect-square relative">
              <Product3DViewer
                productName={name}
                productImage={selectedImage}
              />
            </div>
          </div>

          {/* Thumbnail Images */}
          {images.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {[image, ...images].slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={cn(
                    "aspect-square rounded-lg overflow-hidden border-2 transition-all hover:border-gold",
                    selectedImage === img ? "border-gold" : "border-slate-700",
                  )}
                >
                  <Image
                    src={img}
                    alt={`${name} ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="flex flex-col justify-between">
          {/* Header */}
          <div className="space-y-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-4">{name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-5 w-5",
                        i < Math.floor(rating)
                          ? "fill-gold text-gold"
                          : "text-slate-600",
                      )}
                    />
                  ))}
                </div>
                <span className="text-slate-400">
                  {rating} • {reviews} reviews
                </span>
              </div>

              {/* Price */}
              <div className="text-5xl font-bold text-gold mb-6">
                ${price.toLocaleString()}
              </div>

              <p className="text-slate-300 text-lg leading-relaxed">
                {description}
              </p>
            </div>

            <Separator className="bg-slate-700" />

            {/* Features */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                Key Features
              </h3>
              <ul className="space-y-2">
                {features.slice(0, 4).map((feature, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-slate-300"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4 pt-8">
            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="text-white font-semibold">Quantity:</span>
              <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-700 rounded-lg p-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-1 text-gold hover:bg-gold/10 rounded transition-colors"
                >
                  −
                </button>
                <span className="text-white font-semibold w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-1 text-gold hover:bg-gold/10 rounded transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              className="w-full bg-gold hover:bg-yellow-400 text-black font-bold py-6 rounded-lg text-lg transition-all hover:shadow-lg hover:shadow-gold/50"
            >
              <ShoppingCart className="mr-3 h-6 w-6" />
              Add to Cart - ${(price * quantity).toLocaleString()}
            </Button>

            {/* Secondary Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className={cn(
                  "flex-1 border-gold/50 transition-all",
                  isWishlisted
                    ? "bg-gold/10 text-gold"
                    : "text-gold hover:bg-gold/10",
                )}
                onClick={() => setIsWishlisted(!isWishlisted)}
              >
                <Heart
                  className={cn("mr-2 h-5 w-5", isWishlisted && "fill-current")}
                />
                Wishlist
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800/50"
              >
                <Share2 className="mr-2 h-5 w-5" />
                Share
              </Button>
            </div>

            <Separator className="bg-slate-700" />

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  icon: Truck,
                  label: "Free Shipping",
                  desc: "On orders over $500",
                },
                {
                  icon: Shield,
                  label: "Secure Payment",
                  desc: "100% Protected",
                },
                {
                  icon: RotateCcw,
                  label: "30-Day Returns",
                  desc: "No questions asked",
                },
              ].map(({ icon: Icon, label, desc }) => (
                <div
                  key={label}
                  className="text-center p-3 bg-slate-900/30 rounded-lg border border-slate-700/50"
                >
                  <Icon className="h-5 w-5 text-gold mx-auto mb-2" />
                  <p className="text-xs font-semibold text-white">{label}</p>
                  <p className="text-xs text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="specifications" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full bg-slate-900/50 border border-slate-700 rounded-lg p-1">
          <TabsTrigger
            value="specifications"
            className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
          >
            Specifications
          </TabsTrigger>
          <TabsTrigger
            value="features"
            className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
          >
            Full Features
          </TabsTrigger>
          <TabsTrigger
            value="reviews"
            className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
          >
            Reviews ({reviews})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specifications" className="space-y-4">
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-6">
              Technical Specifications
            </h3>
            <div className="grid grid-cols-2 gap-6">
              {Object.entries(specifications).map(([key, value]) => (
                <div key={key}>
                  <p className="text-sm text-slate-400 mb-1 uppercase tracking-widest">
                    {key}
                  </p>
                  <p className="text-white font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-6">All Features</h3>
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                  <p className="text-slate-300">{feature}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-6">
              Customer Reviews
            </h3>
            <div className="space-y-4">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="pb-4 border-b border-slate-700 last:border-0"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-white">John Doe</p>
                      <p className="text-xs text-slate-400">
                        Verified Purchase
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm">
                    Exceptional quality and craftsmanship. This watch exceeds
                    expectations in every way. Highly recommended!
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
