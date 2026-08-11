import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "@/lib/store";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ZEETCHES | Luxury Timepieces",
  description:
    "Discover exceptional timepieces from the world's finest watchmakers. Swiss precision, Italian elegance, and timeless craftsmanship.",
  keywords:
    "luxury watches, Swiss watches, automatic watches, chronograph, dress watches, diving watches",
  authors: [{ name: "ZEETCHES" }],
  creator: "ZEETCHES",
  publisher: "ZEETCHES",
  metadataBase: new URL("https://zeetches.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://zeetches.com",
    title: "ZEETCHES | Luxury Timepieces",
    description:
      "Discover exceptional timepieces from the world's finest watchmakers.",
    siteName: "ZEETCHES",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ZEETCHES Luxury Watches",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZEETCHES | Luxury Timepieces",
    description:
      "Discover exceptional timepieces from the world's finest watchmakers.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${playfair.variable}`}>
      <body className={`${inter.className} bg-background text-foreground`}>
        <StoreProvider>
          {children}
          <Toaster position="bottom-right" richColors />
        </StoreProvider>
      </body>
    </html>
  );
}
