import { cn } from '@/lib/utils'

export function ProductCardSkeleton() {
  return (
    <div className="product-card">
      {/* Image Skeleton */}
      <div className="product-image-container">
        <div className="w-full h-full skeleton-shimmer" />
      </div>

      {/* Info Skeleton */}
      <div className="p-4 lg:p-6">
        {/* Brand */}
        <div className="skeleton-shimmer h-3 w-20 rounded mb-2" />

        {/* Name */}
        <div className="skeleton-shimmer h-5 w-3/4 rounded mb-2" />

        {/* Price */}
        <div className="skeleton-shimmer h-4 w-24 rounded" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="luxury-container py-32">
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Image Gallery Skeleton */}
        <div className="space-y-4">
          <div className="aspect-square skeleton-shimmer rounded-lg" />
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square skeleton-shimmer rounded-lg" />
            ))}
          </div>
        </div>

        {/* Details Skeleton */}
        <div className="space-y-8">
          {/* Brand */}
          <div className="skeleton-shimmer h-4 w-24 rounded" />

          {/* Title */}
          <div className="skeleton-shimmer h-10 w-3/4 rounded" />

          {/* Price */}
          <div className="skeleton-shimmer h-8 w-32 rounded" />

          {/* Description */}
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-4 rounded" style={{ width: `${85 - i * 10}%` }} />
            ))}
          </div>

          {/* Specs */}
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="skeleton-shimmer h-4 w-24 rounded" />
                <div className="skeleton-shimmer h-4 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
