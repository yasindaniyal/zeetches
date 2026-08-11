import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartDrawer } from '@/components/cart-drawer'
import { ProductCard } from '@/components/product-card'
import { ProductGridSkeleton } from '@/components/product-skeleton'
import { getProducts } from '@/app/actions'

export const revalidate = 60

export default async function PreOwnedPage() {
  const products = await getProducts()

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        <div className="luxury-container py-12">
          <div className="text-center mb-12">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">Certified Heritage</p>
            <h1 className="font-display text-4xl md:text-5xl text-white">
              Certified <span className="text-gradient-gold">Pre-Owned</span>
            </h1>
            <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
              Acquire legendary watchmaking history. Every certified pre-owned timepiece is meticulously inspected, authenticated, and fully serviced by our master watchmakers.
            </p>
          </div>

          <Suspense fallback={<ProductGridSkeleton count={8} />}>
            {products.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-12">
                {products.slice(2, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 border border-dashed border-white/10 rounded-lg mt-12">
                <p className="text-slate-400">No certified pre-owned pieces available right now. Check back soon.</p>
              </div>
            )}
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}
