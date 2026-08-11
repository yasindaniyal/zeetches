import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartDrawer } from '@/components/cart-drawer'
import { ReactNode } from 'react'

interface StaticPageLayoutProps {
  category: string
  title: string
  subtitle: string
  children: ReactNode
}

export function StaticPageLayout({ category, title, subtitle, children }: StaticPageLayoutProps) {
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        <div className="luxury-container py-12 md:py-20 max-w-4xl">
          <div className="text-center mb-16">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">{category}</p>
            <h1 className="font-display text-4xl md:text-5xl text-white mb-6">
              {title}
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed">
              {subtitle}
            </p>
          </div>
          <div className="text-slate-300 space-y-8">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
