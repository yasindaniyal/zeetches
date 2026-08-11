import { StaticPageLayout } from "@/components/static-page-layout";

export default function PrivacyPage() {
  return (
    <StaticPageLayout
      category="Legal"
      title="Privacy Policy"
      subtitle="Your privacy is of utmost importance. Learn how we safeguard your personal and transactional data."
    >
      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">Data Collection</h2>
          <p>
            We collect personal information such as name, email address, phone
            number, and physical shipping address solely to process
            transactions, schedule personal consultations, and deliver purchase
            details.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Secure Transactions
          </h2>
          <p>
            All financial transactions are routed directly via secure,
            PCI-compliant payment gateways (like Stripe). ZEETCHES does not
            store your credit card details or bank credentials on our servers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl text-white">
            Third-Party Sharing
          </h2>
          <p>
            We do not sell, rent, or trade your personal information to third
            parties. Customer data is only shared with trusted courier partners
            (DHL, FedEx) to facilitate safe delivery.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
}
