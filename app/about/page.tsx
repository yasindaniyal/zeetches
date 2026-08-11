import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import Image from "next/image";

export const metadata = {
  title: "About Us | ZEETCHES",
  description:
    "Learn about the legacy of ZEETCHES and our dedication to luxury watchmaking.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal text-white">
        {/* Story Section */}
        <section className="luxury-container py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">
              Our Legacy
            </p>
            <h1 className="font-display text-4xl md:text-6xl mb-6">
              The Art of <span className="text-gradient-gold">zeetches</span>
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed">
              Founded on the principles of heritage, precision, and absolute
              refinement, ZEETCHES brings together the world's most exquisite
              timepieces. We curate and preserve horological masterpieces for
              generations to come.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
            <div className="space-y-6">
              <h2 className="font-display text-3xl text-white">
                Swiss Craftsmanship
              </h2>
              <p className="text-slate-400 leading-relaxed">
                For centuries, Swiss watchmaking has defined the pinnacle of
                mechanical precision. At ZEETCHES, we honor this legacy by
                partnering directly with the most prestigious watch houses,
                ensuring authenticity, excellence, and a standard of care
                unmatched in the industry.
              </p>
              <p className="text-slate-400 leading-relaxed">
                Every automatic movement, chronometer certification, and
                hand-finished bezel is verified by our team of certified
                horologists before it reaches your collection.
              </p>
            </div>
            <div className="relative aspect-square md:aspect-[4/3] rounded-lg overflow-hidden hidden md:block">
              <Image
                src="https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?q=80&w=800&auto=format&fit=crop"
                alt="Watchmaker at work"
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* Core Values */}
          <div className="border-t border-white/10 pt-16">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl">Our Principles</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Absolute Authenticity",
                  desc: "Every timepiece is verified, registered, and comes with original manufacturer documentation and global warranty certificates.",
                },
                {
                  title: "Unrivaled Precision",
                  desc: "We focus on watches that are not only works of art but technical milestones of accuracy and mechanical innovation.",
                },
                {
                  title: "Bespoke Advisory",
                  desc: "Our private consultants guide you through the process of selecting a single heirloom piece or curating a complex portfolio.",
                },
              ].map((value, idx) => (
                <div
                  key={idx}
                  className="p-8 border border-white/5 rounded-lg bg-white/5 hover:border-gold/30 transition-colors"
                >
                  <h3 className="font-display text-xl text-gold mb-4">
                    {value.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {value.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
