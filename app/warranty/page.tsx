import { StaticPageLayout } from "@/components/static-page-layout";

export default function WarrantyPage() {
  return (
    <StaticPageLayout
      category="Services"
      title="Warranty & Guarantees"
      subtitle="Rest assured knowing your horological investments are backed by comprehensive, multi-year warranties."
    >
      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Manufacturer Warranties
          </h2>
          <p>
            All brand-new timepieces sold through ZEETCHES come with the
            official manufacturer warranty cards. The duration is specified by
            each watch brand (typically 2 to 5 years from date of purchase).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            ZEETCHES 24-Month Pre-Owned Warranty
          </h2>
          <p>
            Certified pre-owned timepieces are covered under the ZEETCHES
            Pre-Owned Warranty for a duration of 24 months. This covers
            mechanical failure, movement irregularities, and bezel or hands
            defects.
          </p>
          <p>The warranty does not cover:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Damage caused by physical impacts, dropping, or modifications.
            </li>
            <li>
              Water damage to non-dive watches or watches exceeding rated depth.
            </li>
            <li>
              Normal wear and tear to leather straps, crystals, or bracelets.
            </li>
          </ul>
        </section>
      </div>
    </StaticPageLayout>
  );
}
