"use client"

import { useState, useEffect } from 'react'
import { ChevronDown, X, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Brand, Category } from '@/lib/database.types'

export interface Filters {
  brands: string[]
  categories: string[]
  priceRange: [number, number]
  movementTypes: string[]
  gender: string[]
  sortBy: string
}

interface ProductFiltersProps {
  brands: Brand[]
  categories: Category[]
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  className?: string
}

const MOVEMENT_TYPES = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'quartz', label: 'Quartz' },
  { value: 'manual', label: 'Manual' },
  { value: 'smart', label: 'Smart' },
]

const GENDER_OPTIONS = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'unisex', label: 'Unisex' },
]

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A-Z' },
]

export function ProductFilters({
  brands,
  categories,
  filters,
  onFiltersChange,
  className,
}: ProductFiltersProps) {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    brand: true,
    price: true,
    movement: false,
    gender: false,
  })

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const toggleArrayFilter = (key: 'brands' | 'categories' | 'movementTypes' | 'gender', value: string) => {
    const current = filters[key]
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    updateFilter(key, updated)
  }

  const clearAllFilters = () => {
    onFiltersChange({
      brands: [],
      categories: [],
      priceRange: [0, 50000],
      movementTypes: [],
      gender: [],
      sortBy: 'featured',
    })
  }

  const activeFilterCount =
    filters.brands.length +
    filters.categories.length +
    filters.movementTypes.length +
    filters.gender.length +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < 50000 ? 1 : 0)

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Sort */}
      <div>
        <Label className="luxury-text mb-3 block">Sort By</Label>
        <select
          value={filters.sortBy}
          onChange={(e) => updateFilter('sortBy', e.target.value)}
          className="w-full p-3 border border-border rounded-md bg-background text-sm"
        >
          {SORT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full mb-3"
        >
          <Label className="luxury-text">Price Range</Label>
          <ChevronDown className={cn('w-4 h-4 transition-transform', expandedSections.price && 'rotate-180')} />
        </button>
        {expandedSections.price && (
          <div className="space-y-4">
            <Slider
              min={0}
              max={50000}
              step={100}
              value={[filters.priceRange[1]]}
              onValueChange={([value]) => updateFilter('priceRange', [filters.priceRange[0], value])}
              className="py-4"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>${filters.priceRange[0].toLocaleString()}</span>
              <span>${filters.priceRange[1].toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Brand */}
      <div>
        <button
          onClick={() => toggleSection('brand')}
          className="flex items-center justify-between w-full mb-3"
        >
          <Label className="luxury-text">Brand</Label>
          <ChevronDown className={cn('w-4 h-4 transition-transform', expandedSections.brand && 'rotate-180')} />
        </button>
        {expandedSections.brand && (
          <div className="space-y-3">
            {brands.map(brand => (
              <label key={brand.id} className="flex items-center gap-3 cursor-pointer group">
                <Checkbox
                  checked={filters.brands.includes(brand.id)}
                  onCheckedChange={() => toggleArrayFilter('brands', brand.id)}
                />
                <span className="text-sm group-hover:text-foreground transition-colors">{brand.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Category */}
      <div>
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full mb-3"
        >
          <Label className="luxury-text">Category</Label>
          <ChevronDown className={cn('w-4 h-4 transition-transform', expandedSections.category && 'rotate-180')} />
        </button>
        {expandedSections.category && (
          <div className="space-y-3">
            {categories.map(category => (
              <label key={category.id} className="flex items-center gap-3 cursor-pointer group">
                <Checkbox
                  checked={filters.categories.includes(category.id)}
                  onCheckedChange={() => toggleArrayFilter('categories', category.id)}
                />
                <span className="text-sm group-hover:text-foreground transition-colors">{category.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Movement Type */}
      <div>
        <button
          onClick={() => toggleSection('movement')}
          className="flex items-center justify-between w-full mb-3"
        >
          <Label className="luxury-text">Movement</Label>
          <ChevronDown className={cn('w-4 h-4 transition-transform', expandedSections.movement && 'rotate-180')} />
        </button>
        {expandedSections.movement && (
          <div className="space-y-3">
            {MOVEMENT_TYPES.map(type => (
              <label key={type.value} className="flex items-center gap-3 cursor-pointer group">
                <Checkbox
                  checked={filters.movementTypes.includes(type.value)}
                  onCheckedChange={() => toggleArrayFilter('movementTypes', type.value)}
                />
                <span className="text-sm group-hover:text-foreground transition-colors">{type.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Gender */}
      <div>
        <button
          onClick={() => toggleSection('gender')}
          className="flex items-center justify-between w-full mb-3"
        >
          <Label className="luxury-text">For</Label>
          <ChevronDown className={cn('w-4 h-4 transition-transform', expandedSections.gender && 'rotate-180')} />
        </button>
        {expandedSections.gender && (
          <div className="space-y-3">
            {GENDER_OPTIONS.map(option => (
              <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
                <Checkbox
                  checked={filters.gender.includes(option.value)}
                  onCheckedChange={() => toggleArrayFilter('gender', option.value)}
                />
                <span className="text-sm group-hover:text-foreground transition-colors">{option.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className={className}>
      {/* Desktop Filters */}
      <div className="hidden lg:block">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <h3 className="text-sm font-light tracking-widest uppercase">Filters</h3>
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
        <FilterContent />
      </div>

      {/* Mobile Filter Button */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          onClick={() => setMobileFilterOpen(true)}
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </span>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {activeFilterCount}
            </Badge>
          )}
        </Button>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <>
            <div className="glass-overlay" onClick={() => setMobileFilterOpen(false)} />
            <div className="fixed inset-y-0 left-0 w-full max-w-sm bg-background z-50 p-6 overflow-y-auto slide-up">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-light tracking-widest uppercase">Filters</h3>
                <button onClick={() => setMobileFilterOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterContent />
              <div className="mt-8 flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearAllFilters}
                  className="flex-1"
                >
                  Clear All
                </Button>
                <Button
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 bg-charcoal hover:bg-charcoal/90"
                >
                  Apply
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {filters.brands.map(brandId => {
            const brand = brands.find(b => b.id === brandId)
            return brand ? (
              <Badge
                key={brandId}
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => toggleArrayFilter('brands', brandId)}
              >
                {brand.name}
                <X className="w-3 h-3 ml-1" />
              </Badge>
            ) : null
          })}
          {filters.movementTypes.map(type => {
            const movement = MOVEMENT_TYPES.find(m => m.value === type)
            return movement ? (
              <Badge
                key={type}
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => toggleArrayFilter('movementTypes', type)}
              >
                {movement.label}
                <X className="w-3 h-3 ml-1" />
              </Badge>
            ) : null
          })}
          {filters.gender.map(g => {
            const option = GENDER_OPTIONS.find(o => o.value === g)
            return option ? (
              <Badge
                key={g}
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => toggleArrayFilter('gender', g)}
              >
                {option.label}
                <X className="w-3 h-3 ml-1" />
              </Badge>
            ) : null
          })}
        </div>
      )}
    </div>
  )
}
