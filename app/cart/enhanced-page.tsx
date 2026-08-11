import { EnhancedCart } from "@/components/enhanced-cart";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart | Luxe Timepieces",
  description: "Review your shopping cart",
};

export default function CartPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal pt-20 pb-12">
        <div className="luxury-container">
          <h1 className="text-4xl font-bold text-white mb-8">Shopping Cart</h1>
          <div className="max-w-4xl">
            <EnhancedCart />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
