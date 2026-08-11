"use client"

import { useState, useMemo } from 'react'
import { ProductCard } from '@/components/product-card'
import { ProductFilters, type Filters } from '@/components/product-filters'
import { ProductGridSkeleton } from '@/components/product-skeleton'
import type { ProductWithRelations, Brand, Category } from '@/lib/database.types'

interface CollectionsClientProps {
  products: ProductWithRelations[]
  brands: Brand[]
  categories: Category[]
}

export function CollectionsClient({ products, brands, categories }: CollectionsClientProps) {
  const [filters, setFilters] = useState<Filters>({
    brands: [],
    categories: [],
    priceRange: [0, 50000],
    movementTypes: [],
    gender: [],
    sortBy: 'featured',
  })

  const filteredProducts = useMemo(() => {
    let result = [...products]

    // Apply brand filter
    if (filters.brands.length > 0) {
      result = result.filter(p => filters.brands.includes(p.brand_id))
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      result = result.filter(p => p.category_id && filters.categories.includes(p.category_id))
    }

    // Apply price filter
    result = result.filter(p => p.base_price >= filters.priceRange[0] && p.base_price <= filters.priceRange[1])

    // Apply movement type filter
    if (filters.movementTypes.length > 0) {
      result = result.filter(p => p.movement_type && filters.movementTypes.includes(p.movement_type))
    }

    // Apply gender filter
    if (filters.gender.length > 0) {
      result = result.filter(p => p.gender && filters.gender.includes(p.gender))
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'price-asc':
        result.sort((a, b) => a.base_price - b.base_price)
        break
      case 'price-desc':
        result.sort((a, b) => b.base_price - a.base_price)
        break
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'featured':
      default:
        result.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0))
        break
    }

    return result
  }, [products, filters])

  return (
    <div className="luxury-container pb-24">
      <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-12">
        {/* Filters Sidebar */}
        <aside className="hidden lg:block">
          <ProductFilters
            brands={brands}
            categories={categories}
            filters={filters}
            onFiltersChange={setFilters}
          />
        </aside>

        {/* Product Grid */}
        <div>
          {/* Mobile Filters */}
          <div className="lg:hidden mb-6">
            <ProductFilters
              brands={brands}
              categories={categories}
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'timepiece' : 'timepieces'}
            </p>
          </div>

          {/* Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index < 6}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-24">
              <p className="text-xl font-light mb-2">No timepieces found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filters to find what you&apos;re looking for.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
