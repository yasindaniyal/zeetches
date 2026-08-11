import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-white">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="luxury-container py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="font-display text-2xl mb-4">Stay in Time</h3>
            <p className="text-white/60 text-sm mb-6">
              Subscribe to receive updates on new arrivals, exclusive offers,
              and luxury watch insights.
            </p>
            <form className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-md text-sm placeholder:text-white/40 focus:outline-none focus:border-gold"
              />
              <button type="submit" className="btn-gold">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="luxury-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <h4 className="font-display text-xl tracking-wider mb-6">
              <span className="text-gradient-gold">Zeetches</span>
            </h4>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              Curating exceptional timepieces from the world&apos;s most
              prestigious watchmakers since 2020.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-sm tracking-widest uppercase mb-6">Explore</h5>
            <ul className="space-y-3">
              {[
                { href: "/collections", label: "Collections" },
                { href: "/new-arrivals", label: "New Arrivals" },
                { href: "/bestsellers", label: "Bestsellers" },
                { href: "/pre-owned", label: "Pre-Owned" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/60 text-sm hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h5 className="text-sm tracking-widest uppercase mb-6">Support</h5>
            <ul className="space-y-3">
              {[
                { href: "/contact", label: "Contact Us" },
                { href: "/faq", label: "FAQ" },
                { href: "/shipping", label: "Shipping & Returns" },
                { href: "/warranty", label: "Warranty" },
                { href: "/size-guide", label: "Size Guide" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/60 text-sm hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="text-sm tracking-widest uppercase mb-6">Contact</h5>
            <ul className="space-y-4">
              <li>
                <a
                  href="tel:+923225441495 "
                  className="flex items-center gap-3 text-white/60 text-sm hover:text-gold transition-colors"
                >
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  +92 300 123 4567
                </a>
              </li>
              <li>
                <a
                  href="mailto:care@zeetches.com"
                  className="flex items-center gap-3 text-white/60 text-sm hover:text-gold transition-colors"
                >
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  care@zeetches.com
                </a>
              </li>
              <li className="flex items-start gap-3 text-white/60 text-sm">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  Shop No. 12, Dolmen Mall,
                  <br />
                  Clifton, Karachi, Pakistan
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="luxury-container py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-xs">
              {currentYear} Zeetches. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="/privacy"
                className="text-white/40 text-xs hover:text-white/60 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-white/40 text-xs hover:text-white/60 transition-colors"
              >
                Terms of Service
              </Link>
            </div>
            {/* Payment Icons */}
            {/* <div className="flex items-center gap-3">
              <span className="text-white/40 text-xs">We accept:</span>
              <div className="flex gap-2">
                {["Visa", "Mastercard", "JazzCash", "EasyPaisa"].map(
                  (method) => (
                    <div
                      key={method}
                      className="px-2 py-1 bg-white/10 rounded text-[10px] text-white/60"
                    >
                      {method}
                    </div>
                  ),
                )}
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
