import { getProductBySlug } from "@/app/actions";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "./client";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | ZEETCHES",
    };
  }

  return {
    title: `${product.name} | ${product.brand.name} | ZEETCHES`,
    description:
      product.short_description || product.description?.slice(0, 160),
    openGraph: {
      title: `${product.name} | ${product.brand.name}`,
      description:
        product.short_description || product.description?.slice(0, 160),
      images: product.images.map((img) => ({ url: img.url })),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24">
        <ProductDetailClient product={product} />
      </main>
      <Footer />
    </>
  );
}
