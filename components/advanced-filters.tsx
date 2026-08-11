// @ts-nocheck
"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { ChevronDown, X } from "lucide-react";
import { useState } from "react";

interface FilterState {
  priceRange: [number, number];
  brands: string[];
  styles: string[];
  waterResistance: string[];
  materials: string[];
  movement: string[];
  caseDiameter: [number, number];
}

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  totalResults?: number;
}

const FILTER_OPTIONS = {
  brands: [
    "Rolex",
    "Omega",
    "TAG Heuer",
    "Breitling",
    "Seiko",
    "Tudor",
    "Patek Philippe",
  ],
  styles: ["Luxury", "Sport", "Dress", "Casual", "Chronograph", "Diver"],
  waterResistance: ["30m", "50m", "100m", "300m", "500m", "1000m+"],
  materials: [
    "Stainless Steel",
    "Gold",
    "Platinum",
    "Ceramic",
    "Titanium",
    "Leather",
  ],
  movement: ["Mechanical", "Automatic", "Quartz", "Solar"],
};

export function AdvancedFilters({
  onFilterChange,
  totalResults = 0,
}: AdvancedFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [500, 50000],
    brands: [],
    styles: [],
    waterResistance: [],
    materials: [],
    movement: [],
    caseDiameter: [20, 50],
  });

  const [isOpen, setIsOpen] = useState(false);

  const activeFilterCount =
    filters.brands.length +
    filters.styles.length +
    filters.waterResistance.length +
    filters.materials.length +
    filters.movement.length;

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => {
      const current = prev[key as keyof FilterState];
      if (Array.isArray(current)) {
        if (current.includes(value)) {
          return { ...prev, [key]: current.filter((item) => item !== value) };
        }
        return { ...prev, [key]: [...current, value] };
      }
      return { ...prev, [key]: value };
    });
  };

  const resetFilters = () => {
    setFilters({
      priceRange: [500, 50000],
      brands: [],
      styles: [],
      waterResistance: [],
      materials: [],
      movement: [],
      caseDiameter: [20, 50],
    });
  };

  const handleApply = () => {
    onFilterChange(filters);
    setIsOpen(false);
  };

  return (
    <div className="w-full">
      {/* Filter Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-all duration-300",
          isOpen
            ? "bg-gold/10 border-gold/50 text-gold"
            : "bg-slate-900/50 border-slate-700 text-white hover:border-gold/30",
        )}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Filters</span>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="bg-gold/20 text-gold">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-5 w-5 transition-transform duration-300",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {/* Filter Panel */}
      {isOpen && (
        <div className="mt-4 bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Price Range</h3>
              <span className="text-xs text-gold">
                ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </span>
            </div>
            <Slider
              min={0}
              max={100000}
              step={500}
              value={filters.priceRange}
              onValueChange={(value) =>
                handleFilterChange("priceRange", value as [number, number])
              }
              className="w-full"
            />
          </div>

          {/* Case Diameter */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">
                Case Diameter
              </h3>
              <span className="text-xs text-gold">
                {filters.caseDiameter[0]}mm - {filters.caseDiameter[1]}mm
              </span>
            </div>
            <Slider
              min={20}
              max={50}
              step={1}
              value={filters.caseDiameter}
              onValueChange={(value) =>
                handleFilterChange("caseDiameter", value as [number, number])
              }
              className="w-full"
            />
          </div>

          {/* Accordion Filters */}
          <Accordion type="multiple" defaultValue={["brands"]}>
            {Object.entries(FILTER_OPTIONS).map(([key, options]) => (
              <AccordionItem key={key} value={key} className="border-slate-700">
                <AccordionTrigger className="text-sm font-semibold text-white hover:text-gold transition-colors">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-4">
                  {options.map((option) => (
                    <div key={option} className="flex items-center gap-3">
                      <Checkbox
                        id={`${key}-${option}`}
                        checked={(filters[key as keyof FilterState] as string[]).includes(option)}
                        onCheckedChange={() => handleFilterChange(key, option)}
                        className="border-slate-600 text-gold"
                      />
                      <label
                        htmlFor={`${key}-${option}`}
                        className="text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        {option}
                      </label>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Active Filters */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-700">
              {Object.entries(filters)
                .filter(
                  ([_, value]) => Array.isArray(value) && value.length > 0,
                )
                .flatMap(([key, value]) =>
                  (value as string[]).map((v) => (
                    <Badge
                      key={`${key}-${v}`}
                      variant="outline"
                      className="border-gold/50 text-gold hover:bg-gold/10 cursor-pointer transition-colors"
                      onClick={() => handleFilterChange(key, v)}
                    >
                      {v}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )),
                )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-700">
            <Button
              onClick={handleApply}
              className="flex-1 bg-gold hover:bg-yellow-400 text-black font-semibold rounded-lg transition-all"
            >
              Apply Filters
            </Button>
            {activeFilterCount > 0 && (
              <Button
                onClick={resetFilters}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800/50 rounded-lg transition-all"
              >
                Reset
              </Button>
            )}
          </div>

          {/* Results count */}
          {totalResults > 0 && (
            <p className="text-xs text-slate-400 text-center">
              Showing {totalResults} results
            </p>
          )}
        </div>
      )}
    </div>
  );
}
