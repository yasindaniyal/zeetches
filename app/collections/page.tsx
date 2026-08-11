import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartDrawer } from '@/components/cart-drawer'
import { ProductGridSkeleton } from '@/components/product-skeleton'
import { CollectionsClient } from './client'
import { getProducts, getBrands, getCategories } from '@/app/actions'

export const dynamic = 'force-dynamic'

export default async function CollectionsPage() {
  const [products, brands, categories] = await Promise.all([
    getProducts(),
    getBrands(),
    getCategories(),
  ])

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24">
        <div className="luxury-container py-12">
          <div className="text-center mb-12">
            <p className="luxury-text mb-3">Our Collection</p>
            <h1 className="font-display text-4xl md:text-5xl">
              Exceptional Timepieces
            </h1>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Explore our curated selection of luxury watches from the world&apos;s most prestigious watchmakers.
            </p>
          </div>
        </div>

        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <CollectionsClient
            products={products}
            brands={brands}
            categories={categories}
          />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
