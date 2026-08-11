import { StaticPageLayout } from "@/components/static-page-layout";

export default function ShippingPage() {
  return (
    <StaticPageLayout
      category="Customer Care"
      title="Shipping & Returns"
      subtitle="Complete guide on insured shipping, white-glove delivery, and our 14-day premium return policy."
    >
      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Insured Shipping Policy
          </h2>
          <p>
            Because we handle high-value luxury goods, every shipment from
            ZEETCHES is fully insured during transit. We ship globally via
            secure courier networks (DHL Express, FedEx, and private transit
            partners).
          </p>
          <p>
            A signature is strictly required upon delivery. If you are not
            present, the package will return to a secure holding facility.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Return Eligibility
          </h2>
          <p>
            We offer a 14-day return window from the day of receipt. The
            timepiece must be returned in the exact same condition it was
            delivered, complete with all original tags, box, manuals, and
            warranty documentation.
          </p>
          <p>
            Removal of the security tag voids any return eligibility. Return
            shipping costs and customs duties are the responsibility of the
            client unless the item was damaged in transit.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
}
