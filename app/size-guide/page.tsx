import { StaticPageLayout } from "@/components/static-page-layout";

export default function SizeGuidePage() {
  return (
    <StaticPageLayout
      category="Resources"
      title="Watch Size & Fit Guide"
      subtitle="Find the perfect fit for your wrist. Learn how watch case sizes and strap lengths match your build."
    >
      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">Case Diameters</h2>
          <p>
            The case diameter is the most critical metric for watch fit.
            Standard luxury case sizes range from 34mm to 44mm.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="p-4 border border-white/10 rounded bg-white/5">
              <h3 className="text-gold font-display text-lg mb-2">
                34mm - 38mm
              </h3>
              <p className="text-xs">
                Ideal for classic styling, dress watches, and smaller wrists
                (under 6.5 inches).
              </p>
            </div>
            <div className="p-4 border border-white/10 rounded bg-white/5">
              <h3 className="text-gold font-display text-lg mb-2">
                39mm - 42mm
              </h3>
              <p className="text-xs">
                The universal sweet spot. Fits medium wrists (6.5 to 7.5 inches)
                perfectly.
              </p>
            </div>
            <div className="p-4 border border-white/10 rounded bg-white/5">
              <h3 className="text-gold font-display text-lg mb-2">
                43mm - 45mm
              </h3>
              <p className="text-xs">
                Bold, sporty presence. Ideal for large wrists or highly
                prominent visual display.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            How to Measure Your Wrist
          </h2>
          <p>
            Wrap a flexible measuring tape around your wrist bone. Add 0.25
            inches (or 6mm) for comfortable daily movement. Make sure to note
            this size when placing custom strap adjustments during checkout.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
}
