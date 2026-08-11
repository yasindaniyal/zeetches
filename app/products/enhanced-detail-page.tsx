import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProductDetail } from "@/components/product-detail";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Product Details | Luxe Timepieces",
  description: "View detailed product information",
};

// Mock product data - replace with actual data fetching
const MOCK_PRODUCT = {
  id: "1",
  name: "Rolex Submariner Professional",
  price: 9200,
  rating: 4.9,
  reviews: 156,
  image:
    "https://images.pexels.com/photos/2662927/pexels-photo-2662927.jpeg?auto=compress&cs=tinysrgb&w=600",
  description:
    "The Rolex Submariner is the reference watch for diving and underwater exploration. This professional-grade timepiece features exceptional water resistance, precision engineering, and Swiss watchmaking excellence.",
  specifications: {
    "Case Material": "Stainless Steel / 18K Gold",
    "Case Diameter": "41mm",
    "Water Resistance": "300m / 1000ft",
    Movement: "Automatic / 3230",
    Crystal: "Scratch-resistant Sapphire",
    Bezel: "Unidirectional Rotatable",
    Band: "Oyster Bracelet / Rubber Strap",
    "Power Reserve": "Approximately 70 hours",
  },
  features: [
    "Certified chronometer precision",
    "Helium escape valve for saturation diving",
    "Unidirectional rotating bezel",
    "Screw-down crown with triple waterproofing",
    "Date window with Cyclops lens",
    "Superluminova hands and markers",
    "Scratch-resistant sapphire crystal",
    "Steel Oyster bracelet with safety lock",
    "Tested to 300 meters underwater",
    "Swiss-made automatic movement",
  ],
  images: [
    "https://images.pexels.com/photos/2662927/pexels-photo-2662927.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/2235541/pexels-photo-2235541.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/2705236/pexels-photo-2705236.jpeg?auto=compress&cs=tinysrgb&w=600",
  ],
};

export default function ProductDetailPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal pt-20 pb-12">
        <div className="luxury-container">
          {/* Back Button */}
          <Link href="/collections">
            <Button
              variant="outline"
              className="mb-8 border-slate-600 text-slate-300 hover:bg-slate-800/50"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Collections
            </Button>
          </Link>

          {/* Product Details */}
          <ProductDetail {...MOCK_PRODUCT} />
        </div>
      </main>
      <Footer />
    </>
  );
}
