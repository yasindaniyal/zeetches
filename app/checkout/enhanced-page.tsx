import { CheckoutFlow } from "@/components/checkout-flow";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout | Luxe Timepieces",
  description: "Complete your watch purchase",
};

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal pt-20 pb-12">
        <div className="luxury-container">
          <CheckoutFlow
            onComplete={(orderId) => console.log("Order placed:", orderId)}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
