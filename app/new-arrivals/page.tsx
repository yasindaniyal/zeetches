import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartDrawer } from '@/components/cart-drawer'
import { ProductCard } from '@/components/product-card'
import { ProductGridSkeleton } from '@/components/product-skeleton'
import { getNewArrivals } from '@/app/actions'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function NewArrivalsPage() {
  const newArrivals = await getNewArrivals()

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        <div className="luxury-container py-12">
          {/* Header */}
          <div className="text-center mb-16">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">Latest Releases</p>
            <h1 className="font-display text-4xl md:text-6xl text-white mb-6">
              New <span className="text-gradient-gold">Arrivals</span>
            </h1>
            <p className="text-slate-300 max-w-2xl mx-auto text-lg">
              Explore the latest masterworks fresh from Swiss workshops. Modern innovations combined with timeless elegance.
            </p>
          </div>

          {/* Grid */}
          <Suspense fallback={<ProductGridSkeleton count={8} />}>
            {newArrivals.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                {newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 border border-dashed border-white/10 rounded-lg">
                <p className="text-slate-400">All new arrivals are currently offline. Check back shortly.</p>
                <Link href="/collections" className="inline-block mt-4 btn-gold">
                  Explore Full Collection
                </Link>
              </div>
            )}
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}
