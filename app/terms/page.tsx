import { StaticPageLayout } from "@/components/static-page-layout";

export default function TermsPage() {
  return (
    <StaticPageLayout
      category="Legal"
      title="Terms of Service"
      subtitle="Please review the rules, agreements, and purchase conditions of using the ZEETCHES platform."
    >
      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Purchase Agreements
          </h2>
          <p>
            By placing an order on ZEETCHES, you enter into a binding agreement
            to purchase the selected timepiece. Due to the high value of
            horological assets, we verify all orders manually before shipping.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Pricing & Inventory
          </h2>
          <p>
            We strive to maintain accurate pricing and inventory levels.
            However, in the event of an inventory conflict or error in listing,
            ZEETCHES reserves the right to cancel an order and issue a full
            refund.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Intellectual Property
          </h2>
          <p>
            All website design, product images, graphics, and textual content
            are properties of ZEETCHES or the watchmakers we partner with. Any
            unauthorized copying or distribution is strictly prohibited.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
}
