"use client";

import { ArrowRight, Award, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function Hero3DWatch() {
  return (
    <section className="relative min-h-[92vh] w-full text-white overflow-hidden flex items-center pt-24 pb-16">
      {/* Full Hero Background Image */}
      <Image
        src="/product-images/banner.jpg"
        alt="Zeetches Hero Banner"
        fill
        className="object-cover object-center filter brightness-[0.75] scale-105 transition-all duration-1000"
        priority
      />

      {/* Luxury Gradient Overlays for readable text and depth */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-transparent z-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40 z-0" />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-gold/15 rounded-full blur-[140px] pointer-events-none z-0" />

      <div className="luxury-container relative z-10 w-full">
        <div className="max-w-2xl space-y-8 text-center lg:text-left">
          {/* Tag Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold/15 border border-gold/30 text-gold text-xs tracking-[0.25em] uppercase backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Peak of Watchmaking</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight text-white leading-[1.1]">
            Crafted for <br />
            <span className="text-gradient-gold font-normal">Generations</span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-300 text-base sm:text-lg font-light leading-relaxed max-w-xl">
            Explore an extraordinary collection of authenticated luxury
            timepieces. Engineered with uncompromising Swiss precision and
            enduring aesthetic mastery.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
            <Link
              href="/collections"
              className="w-full sm:w-auto btn-gold group px-8 py-4 text-sm font-semibold tracking-wide flex items-center justify-center shadow-2xl hover:shadow-gold/20"
            >
              Explore Collection
              <ArrowRight className="w-4 h-4 ml-2.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="#zeetches-story"
              className="w-full sm:w-auto px-7 py-4 rounded-lg border border-white/20 bg-white/5 backdrop-blur-sm text-slate-200 hover:text-white hover:border-gold/50 hover:bg-white/10 transition-all text-sm font-medium flex items-center justify-center"
            >
              Our Heritage
            </Link>
          </div>

          {/* Feature Highlights */}
          <div className="pt-8 border-t border-white/15 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="flex items-center gap-1.5 text-gold text-sm font-medium mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Authentic</span>
              </div>
              <p className="text-xs text-slate-400">Certified inspection</p>
            </div>

            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="flex items-center gap-1.5 text-gold text-sm font-medium mb-1">
                <Award className="w-4 h-4" />
                <span>2 Year Warranty</span>
              </div>
              <p className="text-xs text-slate-400">Full global protection</p>
            </div>

            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <p className="font-display text-lg text-white font-medium mb-0.5">
                500+
              </p>
              <p className="text-xs text-slate-400">Exclusive models</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
