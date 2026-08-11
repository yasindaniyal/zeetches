"use client";

import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    watchInterest: "general",
    date: "",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      toast.success("Consultation Request Submitted!", {
        description:
          "One of our ZEETCHES specialists will contact you within 24 hours.",
      });
      setFormData({
        name: "",
        email: "",
        phone: "",
        watchInterest: "general",
        date: "",
        notes: "",
      });
      setSubmitting(false);
    }, 1200);
  };

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal text-white">
        <div className="luxury-container py-12">
          {/* Header */}
          <div className="text-center mb-16">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">
              Private Consultation
            </p>
            <h1 className="font-display text-4xl md:text-6xl text-white mb-6">
              Schedule a{" "}
              <span className="text-gradient-gold">Consultation</span>
            </h1>
            <p className="text-slate-300 max-w-2xl mx-auto text-lg">
              Book a session with one of our certified watch experts for an
              online video consultation or a private viewing.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Contact Details */}
            <div className="lg:col-span-5 space-y-8 bg-white/5 border border-white/10 rounded-lg p-8">
              <h2 className="font-display text-2xl text-white border-b border-white/10 pb-4">
                Our Salons
              </h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-medium text-white">Geneva Salon</h3>
                    <p className="text-sm text-slate-400">
                      Rue du Rhône 42, 1204 Genève, Switzerland
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-medium text-white">London Salon</h3>
                    <p className="text-sm text-slate-400">
                      160 New Bond St, London W1S 2UE, United Kingdom
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-medium text-white">Direct Line</h3>
                    <p className="text-sm text-slate-400">+41 22 555 0190</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-medium text-white">Email Address</h3>
                    <p className="text-sm text-slate-400">
                      concierge@ZEETCHES.com
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-medium text-white">Salon Hours</h3>
                    <p className="text-sm text-slate-400">
                      Monday - Saturday: 10:00 AM - 6:00 PM CET
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-lg p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter full name"
                      className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="Enter email address"
                      className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                    Area of Interest
                  </label>
                  <select
                    value={formData.watchInterest}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        watchInterest: e.target.value,
                      })
                    }
                    className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all"
                  >
                    <option value="general" className="bg-charcoal text-white">
                      General Inquiry
                    </option>
                    <option value="purchase" className="bg-charcoal text-white">
                      Acquiring a Specific Timepiece
                    </option>
                    <option value="sell" className="bg-charcoal text-white">
                      Consignment & Trade-in
                    </option>
                    <option value="service" className="bg-charcoal text-white">
                      Servicing & Maintenance
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 mb-2 font-medium">
                    Additional Details / Request
                  </label>
                  <textarea
                    rows={4}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder="Describe any specific watches or preferences..."
                    className="w-full bg-white/5 border border-white/10 focus:border-gold outline-none px-4 py-3 rounded text-white text-sm transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold justify-center py-4 uppercase tracking-[0.2em] text-xs font-semibold"
                >
                  {submitting
                    ? "Submitting Request..."
                    : "Schedule Private Viewing"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
