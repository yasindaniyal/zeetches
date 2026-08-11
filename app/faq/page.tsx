import { StaticPageLayout } from "@/components/static-page-layout";

export default function FAQPage() {
  const faqs = [
    {
      q: "Are all timepieces sold on ZEETCHES authentic?",
      a: "Absolutely. Every single timepiece listed on ZEETCHES undergoes a multi-point authentication process by our certified Swiss-trained master watchmakers before being listed. We guarantee 100% authenticity on all products.",
    },
    {
      q: "Do you offer a warranty on watches?",
      a: "Yes. All new timepieces come with the original manufacturer warranty. Certified pre-owned timepieces purchased from us include a 24-month ZEETCHES comprehensive warranty covering mechanical parts and manufacturing defects.",
    },
    {
      q: "How long does shipping take?",
      a: "We offer secure, insured international shipping. Domestic deliveries within Pakistan typically take 2-4 business days. International shipping to major hubs (US, Europe, Middle East) takes 5-9 business days, subject to customs clearance.",
    },
    {
      q: "Can I request a specific watch that is not in stock?",
      a: "Yes, our concierge service specializes in sourcing rare, vintage, and sold-out timepieces. Please navigate to our consultation booking or contact page to submit a sourcing request.",
    },
  ];

  return (
    <StaticPageLayout
      category="Customer Care"
      title="Frequently Asked Questions"
      subtitle="Find answers to common questions about purchasing, servicing, and authenticating luxury timepieces."
    >
      <div className="space-y-6">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="p-6 border border-white/10 rounded-lg bg-white/5"
          >
            <h3 className="font-display text-lg text-gold mb-3">{faq.q}</h3>
            <p className="text-slate-300 text-sm leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </StaticPageLayout>
  );
}
