import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartDrawer } from '@/components/cart-drawer'
import { ProductCard } from '@/components/product-card'
import { ProductGridSkeleton } from '@/components/product-skeleton'
import { getFeaturedProducts } from '@/app/actions'

export const revalidate = 60

export default async function BestsellersPage() {
  const products = await getFeaturedProducts()

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        <div className="luxury-container py-12">
          <div className="text-center mb-12">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">Curated Selection</p>
            <h1 className="font-display text-4xl md:text-5xl text-white">
              Bestselling <span className="text-gradient-gold">Timepieces</span>
            </h1>
            <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
              Discover our most sought-after luxury watches, representing the pinnacle of popularity and exceptional craftsmanship.
            </p>
          </div>

          <Suspense fallback={<ProductGridSkeleton count={8} />}>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-12">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}
