import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { OrderTracking } from "@/components/order-tracking";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order Tracking | Luxe Timepieces",
  description: "Track your orders",
};

// Mock data - replace with actual data fetching
const MOCK_ORDERS = [
  {
    id: "ORD-2026-001",
    date: "2026-06-10",
    status: "shipped" as const,
    total: 9200,
    trackingNumber: "TRK-123456789",
    estimatedDelivery: "June 15, 2026",
    items: [
      {
        id: "1",
        name: "Rolex Submariner Professional",
        quantity: 1,
        price: 9200,
      },
    ],
  },
  {
    id: "ORD-2026-002",
    date: "2026-06-05",
    status: "delivered" as const,
    total: 6150,
    trackingNumber: "TRK-987654321",
    estimatedDelivery: "June 12, 2026",
    items: [
      { id: "2", name: "Omega Seamaster Diver 300M", quantity: 1, price: 6150 },
    ],
  },
  {
    id: "ORD-2026-003",
    date: "2026-06-12",
    status: "processing" as const,
    total: 5850,
    items: [
      {
        id: "3",
        name: "TAG Heuer Carrera Chronograph",
        quantity: 1,
        price: 5850,
      },
    ],
  },
];

export default function OrderTrackingPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal pt-20 pb-12">
        <div className="luxury-container">
          <h1 className="text-4xl font-bold text-white mb-8">Order Tracking</h1>
          <OrderTracking orders={MOCK_ORDERS} />
        </div>
      </main>
      <Footer />
    </>
  );
}
