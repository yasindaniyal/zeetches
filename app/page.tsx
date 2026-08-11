import { getBrands, getFeaturedProducts, getNewArrivals } from "@/app/actions";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero3DWatch } from "@/components/hero-3d-watch";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-skeleton";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredProducts, newArrivals, brands] = await Promise.all([
    getFeaturedProducts(),
    getNewArrivals(),
    getBrands(),
  ]);

  return (
    <>
      <Header />
      <CartDrawer />
      <main>
        {/* 3D Scroll Hero Section */}
        <Hero3DWatch />

        {/* Featured Brands */}
        <section className="py-16 border-b border-border">
          <div className="luxury-container">
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
              {brands
                .filter((b) => b.is_featured)
                .map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/brands/${brand.slug}`}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <p className="text-sm font-light tracking-[0.15em] uppercase">
                      {brand.name}
                    </p>
                  </Link>
                ))}
            </div>
          </div>
        </section>

        {/* Featured Collection */}
        <section className="py-24">
          <div className="luxury-container">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="luxury-text mb-3">Handpicked Selection</p>
                <h2 className="font-display text-3xl md:text-4xl">
                  Featured Timepieces
                </h2>
              </div>
              <Link
                href="/collections"
                className="hidden sm:flex items-center gap-2 text-sm hover:text-gold transition-colors group"
              >
                View All
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <Suspense fallback={<ProductGridSkeleton count={6} />}>
              {featuredProducts.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 lg:gap-8">
                  {featuredProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={index < 3}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 px-6 bg-white/5 border border-white/10 rounded-2xl max-w-xl mx-auto">
                  <p className="font-display text-xl text-white mb-2">Explore Our Collections</p>
                  <p className="text-slate-400 text-sm mb-6">Discover our complete range of precision luxury watches.</p>
                  <Link href="/collections" className="btn-gold inline-flex items-center gap-2">
                    Browse All Timepieces
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </Suspense>

            <Link
              href="/collections"
              className="sm:hidden flex items-center justify-center gap-2 mt-8 btn-luxury-outline"
            >
              View All Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Luxury Banner */}
        <section id="zeetches-story" className="py-24 bg-secondary/30">
          <div className="luxury-container">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image
                  src="/product-images/luxury-watch-detail.jpg"
                  alt="Zeetches Luxury Watch Detail"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="space-y-6">
                <p className="luxury-text">The Art of zeetches</p>
                <h3 className="font-display text-3xl md:text-4xl">
                  Where Precision Meets Passion
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Each timepiece in our collection represents centuries of
                  luxury watchmaking innovation. From the intricate dance of a
                  tourbillon to the rhythmic heartbeat of an automatic movement,
                  we celebrate the mastery of mechanical watchmaking.
                </p>
                <div className="grid grid-cols-3 gap-6 pt-4">
                  <div>
                    <p className="font-display text-3xl text-gold mb-2">500+</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      Timepieces
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl text-gold mb-2">50+</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      Brands
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl text-gold mb-2">15+</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      Years
                    </p>
                  </div>
                </div>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm hover:text-gold transition-colors group"
                >
                  Our Story
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* New Arrivals */}
        <section className="py-24">
          <div className="luxury-container">
            <div className="text-center mb-12">
              <p className="luxury-text mb-3">Just Arrived</p>
              <h2 className="font-display text-3xl md:text-4xl">
                New Arrivals
              </h2>
            </div>

            <Suspense fallback={<ProductGridSkeleton count={4} />}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {newArrivals.slice(0, 4).map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 4}
                  />
                ))}
              </div>
            </Suspense>

            <div className="text-center mt-12">
              <Link href="/new-arrivals" className="btn-luxury">
                View All New Arrivals
              </Link>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="py-24 bg-charcoal text-white">
          <div className="luxury-container">
            <div className="text-center mb-16">
              <p className="text-gold text-xs tracking-[0.2em] uppercase mb-3">
                Our Services
              </p>
              <h2 className="font-display text-3xl md:text-4xl text-white">
                Exceptional Care
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Authentication",
                  description:
                    "Every timepiece undergoes rigorous authentication by certified horologists.",
                },
                {
                  title: "Global Warranty",
                  description:
                    "Comprehensive warranty coverage with service centers worldwide.",
                },
                {
                  title: "Personal Consultation",
                  description:
                    "Dedicated experts to guide your timepiece journey.",
                },
              ].map((service, index) => (
                <div
                  key={index}
                  className="text-center p-8 border border-white/10 rounded-lg hover:border-gold/50 transition-colors"
                >
                  <h3 className="font-display text-xl mb-4">{service.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-24">
          <div className="luxury-container">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl mb-6">
                Begin Your Timepiece Journey
              </h2>
              <p className="text-muted-foreground mb-8">
                Whether you&apos;re seeking your first luxury watch or adding to
                a treasured collection, our experts are here to guide you every
                step of the way.
              </p>
              <Link href="/contact" className="btn-gold">
                Schedule a Consultation
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
