"use client";

import type { ProductWithRelations } from "@/lib/database.types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductWithRelations[]>(
    [],
  );
  const [isSearching, setIsSearching] = useState(false);
  const { cart, toggleCart, cartCount, wishlist } = useStore();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(searchQuery)}`,
        );
        if (!res.ok) throw new Error("Search failed");
        const results: ProductWithRelations[] = await res.json();
        setSearchResults(results);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Prevent scroll when search overlay is open
  useEffect(() => {
    if (searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  return (
    <>
      <header
        // className={cn(
        //   "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        //   scrolled
        //     ? "bg-background/95 backdrop-blur-md border-b border-border/50 py-4"
        //     : "bg-transparent py-6",
        // )}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled
            ? "bg-[#121824]/95 backdrop-blur-md border-b border-[#45f3ff]/10 py-4"
            : "bg-[#121824]/30 backdrop-blur-md py-6",
        )}
      >
        <div className="luxury-container flex items-center justify-between">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -ml-2"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          {/* Logo */}
          <Link href="/" className="group">
            <h1 className="font-display text-2xl tracking-[0.2em] uppercase">
              <span className="text-gradient-gold">Zeetches</span>
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link
              href="/collections"
              className="luxury-text hover:text-gold transition-colors text-white"
            >
              Collections
            </Link>
            <Link
              href="/new-arrivals"
              className="luxury-text hover:text-gold transition-colors text-white"
            >
              New Arrivals
            </Link>
            <Link
              href="/about"
              className="luxury-text hover:text-gold transition-colors text-white"
            >
              About
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4 text-white">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 hover:bg-gold/50 rounded-full transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5 " />
            </button>

            <Link
              href="/wishlist"
              className="hidden sm:flex p-2 hover:bg-gold/50 rounded-full transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.items.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                  {wishlist.items.length}
                </span>
              )}
            </Link>

            <button
              onClick={toggleCart}
              className="p-2 hover:bg-gold/50 rounded-full transition-colors relative"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={cn(
            "lg:hidden absolute top-full left-0 right-0 bg-background border-b border-border transition-all duration-300 overflow-hidden",
            mobileMenuOpen ? "max-h-[300px] opacity-100" : "max-h-0 opacity-0",
          )}
        >
          <nav className="luxury-container py-6 flex flex-col gap-4">
            <Link
              href="/collections"
              className="luxury-text hover:text-foreground transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Collections
            </Link>
            <Link
              href="/new-arrivals"
              className="luxury-text hover:text-foreground transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              New Arrivals
            </Link>
            <Link
              href="/about"
              className="luxury-text hover:text-foreground transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
          </nav>
        </div>
      </header>

      {/* Interactive Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] bg-charcoal/90 backdrop-blur-md flex flex-col pt-24 px-6 md:px-12 animate-in fade-in duration-300">
          <div className="max-w-4xl mx-auto w-full flex flex-col">
            <div className="flex justify-between items-center border-b border-border/50 pb-6 mb-8">
              <h2 className="font-display text-2xl text-white tracking-wider">
                Search Collection
              </h2>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="p-3 hover:bg-white/10 rounded-full text-white transition-colors"
                aria-label="Close search"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search watches, styles, movement..."
                className="w-full bg-white/5 border border-white/15 focus:border-gold outline-none px-6 py-4 text-white text-lg rounded-lg transition-all"
                autoFocus
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 w-6 h-6" />
            </div>

            {/* Suggestions / Results */}
            <div className="mt-8 overflow-y-auto max-h-[60vh] pr-2">
              {isSearching ? (
                <div className="text-center py-12">
                  <div className="inline-block w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-white/60 text-sm">
                    Searching our collection...
                  </p>
                </div>
              ) : searchResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResults.map((product) => {
                    const primaryImage =
                      product.images.find((img) => img.is_primary) ||
                      product.images[0];
                    return (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/30 rounded-lg transition-all group"
                      >
                        <div className="relative w-16 h-16 rounded overflow-hidden flex-shrink-0 bg-charcoal">
                          <img
                            src={primaryImage?.url || "/watch-placeholder.jpg"}
                            alt={product.name}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div>
                          <p className="text-xs text-gold uppercase tracking-wider">
                            {product.brand.name}
                          </p>
                          <h4 className="text-white font-medium group-hover:text-gold transition-colors">
                            {product.name}
                          </h4>
                          <p className="text-white/60 text-sm">
                            ${Number(product.base_price).toLocaleString()}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : searchQuery.trim().length > 0 ? (
                <div className="text-center py-12">
                  <p className="text-white/60">
                    No timepieces found matching "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="text-white/40 text-sm">
                  <p className="mb-3 uppercase tracking-wider text-xs font-semibold text-gold">
                    Suggested Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Rolex",
                      "Omega",
                      "Automatic",
                      "Quartz",
                      "Gold",
                      "Strap",
                    ].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full transition-colors text-xs"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
