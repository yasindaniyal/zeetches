// @ts-nocheck
import { getProducts } from "@/app/actions";
import { AdvancedFilters } from "@/components/advanced-filters";
import { EnhancedProductCard } from "@/components/enhanced-product-card";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProductGridSkeleton } from "@/components/product-skeleton";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Collections | Luxe Timepieces",
  description: "Browse our exclusive collection of luxury watches",
};

export const revalidate = 60;

export default async function CollectionsPage() {
  const products = await getProducts();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        {/* Hero Section */}
        <section className="luxury-container py-12 md:py-20">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-4">
              Our <span className="text-gradient-gold">Collections</span>
            </h1>
            <p className="text-lg text-slate-300">
              Discover our curated selection of premium timepieces from around
              the world
            </p>
          </div>

          {/* Collections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters */}
            <div className="lg:col-span-1">
              <Suspense
                fallback={
                  <div className="h-64 bg-slate-900/50 rounded-lg animate-pulse" />
                }
              >
                <AdvancedFilters
                  onFilterChange={(filters) => console.log("Filters:", filters)}
                  totalResults={products.length}
                />
              </Suspense>
            </div>

            {/* Products Grid */}
            <div className="lg:col-span-3">
              <Suspense fallback={<ProductGridSkeleton />}>
                {products.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <EnhancedProductCard
                        key={product.id}
                        id={product.id}
                        name={product.name}
                        price={product.price}
                        image={product.image}
                        slug={product.id.toLowerCase()}
                        isNew={Math.random() > 0.7}
                        isFeatured={Math.random() > 0.8}
                        rating={4.5 + Math.random() * 0.5}
                        reviews={Math.floor(50 + Math.random() * 150)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="col-span-full text-center py-12">
                    <p className="text-slate-400">No products found</p>
                  </div>
                )}
              </Suspense>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
