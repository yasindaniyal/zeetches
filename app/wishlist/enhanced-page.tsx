import { EnhancedWishlist } from "@/components/enhanced-wishlist";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wishlist | Luxe Timepieces",
  description: "Your favorite watches",
};

// Mock data - replace with actual data fetching
const MOCK_WISHLIST_ITEMS = [
  {
    id: "1",
    name: "Rolex Submariner Professional",
    price: 9200,
    image:
      "https://images.pexels.com/photos/2662927/pexels-photo-2662927.jpeg?auto=compress&cs=tinysrgb&w=400",
    slug: "rolex-submariner-professional",
  },
  {
    id: "2",
    name: "Omega Seamaster Diver 300M",
    price: 6150,
    image:
      "https://images.pexels.com/photos/2235541/pexels-photo-2235541.jpeg?auto=compress&cs=tinysrgb&w=400",
    slug: "omega-seamaster-diver-300m",
  },
  {
    id: "3",
    name: "TAG Heuer Carrera Chronograph",
    price: 5850,
    image:
      "https://images.pexels.com/photos/2705236/pexels-photo-2705236.jpeg?auto=compress&cs=tinysrgb&w=400",
    slug: "tag-heuer-carrera-chronograph",
  },
];

export default function WishlistPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-charcoal pt-20 pb-12">
        <div className="luxury-container">
          <EnhancedWishlist items={MOCK_WISHLIST_ITEMS} />
        </div>
      </main>
      <Footer />
    </>
  );
}
