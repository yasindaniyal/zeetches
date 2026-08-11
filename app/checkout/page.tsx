"use client";

import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const WHATSAPP_NUMBER = "923225441495 "; // ← Replace with your actual number

const PAKISTANI_PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Azad Kashmir",
  "Gilgit-Baltistan",
];

interface FormData {
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  province: string;
  notes: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartTotal, cartSubtotal, clearCart, isHydrated } = useStore();
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">(
    "standard",
  );
  const [sent, setSent] = useState(false);
  const [shake, setShake] = useState(false);
  const [showErrorBanner, setShowErrorBanner] = useState(false);

  // Refs for auto-scroll to first invalid field
  const refs = {
    firstName: useRef<HTMLDivElement>(null),
    lastName: useRef<HTMLDivElement>(null),
    phone: useRef<HTMLDivElement>(null),
    street: useRef<HTMLDivElement>(null),
    city: useRef<HTMLDivElement>(null),
    province: useRef<HTMLDivElement>(null),
  };

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    phone: "",
    street: "",
    apartment: "",
    city: "",
    province: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});

  const shipping =
    shippingMethod === "express" ? 700 : cartSubtotal >= 5000 ? 0 : 200;
  const orderTotal = cartTotal + shipping;

  useEffect(() => {
    if (isHydrated && cart.items.length === 0 && !sent) {
      router.push("/collections");
    }
  }, [isHydrated, cart.items.length, sent, router]);

  if (!isHydrated) return null;
  if (cart.items.length === 0 && !sent) return null;

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^[\d\s\-+()]+$/.test(form.phone))
      e.phone = "Enter a valid phone number";
    if (!form.street.trim()) e.street = "Street address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.province.trim()) e.province = "Province is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const scrollToFirstError = (e: Partial<FormData>) => {
    const order: (keyof typeof refs)[] = [
      "firstName",
      "lastName",
      "phone",
      "street",
      "city",
      "province",
    ];
    for (const key of order) {
      if (e[key] && refs[key]?.current) {
        refs[key].current!.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        break;
      }
    }
  };

  const buildMessage = () => {
    const itemLines = cart.items
      .map((item) => {
        const price =
          item.product.base_price + (item.variant?.price_adjustment || 0);
        const parts = [
          `▪ *${item.product.name}* × ${item.quantity}`,
          `   Brand: ${item.product.brand.name}`,
          item.product.sku ? `   SKU: ${item.product.sku}` : "",
          item.variant
            ? `   Variant: ${item.variant.strap_material} / ${item.variant.strap_color}`
            : "",
          item.product.movement_type
            ? `   Movement: ${item.product.movement_type}`
            : "",
          item.product.case_size_mm
            ? `   Case: ${item.product.case_size_mm}mm`
            : "",
          `   Price: Rs. ${Math.round(price * item.quantity).toLocaleString("en-PK")}`,
        ];
        return parts.filter(Boolean).join("\n");
      })
      .join("\n\n");

    const address = [form.street, form.apartment, form.city, form.province]
      .filter(Boolean)
      .join(", ");

    const lines = [
      `🕐 *New Order – Zeetches*`,
      ``,
      `👤 *Customer Details*`,
      `Name: ${form.firstName} ${form.lastName}`,
      `Phone: ${form.phone}`,
      `Address: ${address}`,
      `Shipping: ${shippingMethod === "express" ? "Express (2-3 days)" : "Standard (5-7 days)"}`,
      form.notes ? `Notes: ${form.notes}` : "",
      ``,
      `🛒 *Order Items*`,
      itemLines,
      ``,
      `💰 *Order Summary*`,
      `Subtotal: ${formatPrice(cartSubtotal)}`,
      cart.discount > 0
        ? `Discount (${cart.couponCode}): -${formatPrice(cart.discount)}`
        : "",
      `Shipping: ${shipping === 0 ? "Free" : formatPrice(shipping)}`,
      `*Total: ${formatPrice(orderTotal)}*`,
      ``,
      `Please confirm my order. Thank you! 🙏`,
    ];

    return encodeURIComponent(lines.filter((l) => l !== null).join("\n"));
  };

  const handleSend = () => {
    const e: Partial<FormData> = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^[\d\s\-+()]+$/.test(form.phone))
      e.phone = "Enter a valid phone number";
    if (!form.street.trim()) e.street = "Street address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.province.trim()) e.province = "Province is required";
    setErrors(e);

    if (Object.keys(e).length > 0) {
      triggerShake();
      setShowErrorBanner(true);
      scrollToFirstError(e);
      return;
    }

    setShowErrorBanner(false);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${buildMessage()}`;
    window.open(url, "_blank");
    setSent(true);
    clearCart();
  };

  // ─── Success screen ───────────────────────────────────────────────────────
  if (sent) {
    return (
      <>
        <Header />
        <CartDrawer />
        <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal flex items-center justify-center">
          <div className="max-w-lg w-full mx-auto px-6 text-center py-20">
            {/* Green tick */}
            <div className="w-24 h-24 rounded-full bg-[#25D366]/20 border-2 border-[#25D366] flex items-center justify-center mx-auto mb-8">
              <Check className="w-12 h-12 text-[#25D366]" />
            </div>
            <h1 className="font-display text-3xl text-white mb-4">
              Order Sent!
            </h1>
            <p className="text-slate-300 mb-2">
              Your order has been sent to WhatsApp. Our team will confirm it
              shortly.
            </p>
            <p className="text-sm text-slate-400 mb-10">
              If WhatsApp didn&apos;t open, please reach us at{" "}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                className="text-[#25D366] underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                +{WHATSAPP_NUMBER}
              </a>
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 btn-gold px-8 py-4 rounded-lg font-semibold text-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ─── Checkout Form ────────────────────────────────────────────────────────
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="pt-24 min-h-screen bg-gradient-to-b from-slate-950 to-charcoal">
        <div className="luxury-container py-12">
          {/* Back */}
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>

          {/* Validation error banner */}
          {showErrorBanner && (
            <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl px-4 py-3 text-sm">
              <span className="text-lg">⚠️</span>
              <span>
                Please fill in all required fields before sending your order.
              </span>
              <button
                onClick={() => setShowErrorBanner(false)}
                className="ml-auto text-red-400/60 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          )}

          <div className="grid lg:grid-cols-[1fr_400px] gap-12">
            {/* ── Left: Form ── */}
            <div className="space-y-8">
              {/* Header */}
              <div>
                <p className="text-[#25D366] text-xs tracking-[0.3em] uppercase mb-2 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Order via WhatsApp
                </p>
                <h1 className="font-display text-3xl text-white">Checkout</h1>
                <p className="text-slate-400 text-sm mt-2">
                  Fill in your details and we&apos;ll confirm your order on
                  WhatsApp.
                </p>
              </div>

              {/* Contact */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h2 className="font-display text-lg text-white mb-5 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gold" />
                  Contact Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div ref={refs.firstName}>
                    <Field
                      id="firstName"
                      label="First Name *"
                      value={form.firstName}
                      error={errors.firstName}
                      onChange={(v) => {
                        setForm({ ...form, firstName: v });
                        if (errors.firstName)
                          setErrors({ ...errors, firstName: undefined });
                      }}
                    />
                  </div>
                  <div ref={refs.lastName}>
                    <Field
                      id="lastName"
                      label="Last Name *"
                      value={form.lastName}
                      error={errors.lastName}
                      onChange={(v) => {
                        setForm({ ...form, lastName: v });
                        if (errors.lastName)
                          setErrors({ ...errors, lastName: undefined });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2" ref={refs.phone}>
                    <Field
                      id="phone"
                      label="WhatsApp / Phone Number *"
                      placeholder="e.g. 03001234567"
                      value={form.phone}
                      error={errors.phone}
                      onChange={(v) => {
                        setForm({ ...form, phone: v });
                        if (errors.phone)
                          setErrors({ ...errors, phone: undefined });
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h2 className="font-display text-lg text-white mb-5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gold" />
                  Delivery Address
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2" ref={refs.street}>
                    <Field
                      id="street"
                      label="Street Address *"
                      placeholder="House / Flat No., Street"
                      value={form.street}
                      error={errors.street}
                      onChange={(v) => {
                        setForm({ ...form, street: v });
                        if (errors.street)
                          setErrors({ ...errors, street: undefined });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Field
                      id="apartment"
                      label="Apartment / Area (optional)"
                      value={form.apartment}
                      onChange={(v) => setForm({ ...form, apartment: v })}
                    />
                  </div>
                  <div ref={refs.city}>
                    <Field
                      id="city"
                      label="City *"
                      value={form.city}
                      error={errors.city}
                      onChange={(v) => {
                        setForm({ ...form, city: v });
                        if (errors.city)
                          setErrors({ ...errors, city: undefined });
                      }}
                    />
                  </div>
                  {/* Province select */}
                  <div ref={refs.province}>
                    <Label
                      htmlFor="province"
                      className="text-slate-300 text-sm mb-1.5 block"
                    >
                      Province *
                    </Label>
                    <div className="relative">
                      <select
                        id="province"
                        value={form.province}
                        onChange={(e) =>
                          setForm({ ...form, province: e.target.value })
                        }
                        className={cn(
                          "w-full p-3 border rounded-lg bg-white/5 text-white text-sm appearance-none focus:outline-none focus:border-gold transition-colors",
                          errors.province
                            ? "border-red-500"
                            : "border-white/20",
                        )}
                      >
                        <option value="" className="bg-slate-900">
                          Select province
                        </option>
                        {PAKISTANI_PROVINCES.map((p) => (
                          <option key={p} value={p} className="bg-slate-900">
                            {p}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                    {errors.province && (
                      <p className="text-xs text-red-400 mt-1">
                        {errors.province}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Label
                      htmlFor="notes"
                      className="text-slate-300 text-sm mb-1.5 block"
                    >
                      Special Instructions (optional)
                    </Label>
                    <textarea
                      id="notes"
                      value={form.notes}
                      onChange={(e) =>
                        setForm({ ...form, notes: e.target.value })
                      }
                      rows={3}
                      placeholder="Any special request, gift message, etc."
                      className="w-full p-3 border border-white/20 rounded-lg bg-white/5 text-white text-sm resize-none focus:outline-none focus:border-gold transition-colors placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Method */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h2 className="font-display text-lg text-white mb-5 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-gold" />
                  Shipping Method
                </h2>
                <div className="space-y-3">
                  <ShippingOption
                    value="standard"
                    selected={shippingMethod}
                    onSelect={setShippingMethod}
                    icon={<Package className="w-5 h-5" />}
                    title="Standard Delivery"
                    subtitle="5–7 business days"
                    price={cartSubtotal >= 5000 ? "Free" : formatPrice(200)}
                  />
                  <ShippingOption
                    value="express"
                    selected={shippingMethod}
                    onSelect={setShippingMethod}
                    icon={<Zap className="w-5 h-5" />}
                    title="Express Delivery"
                    subtitle="2–3 business days"
                    price={formatPrice(700)}
                  />
                </div>
                {cartSubtotal >= 5000 && shippingMethod === "standard" && (
                  <p className="text-xs text-[#25D366] mt-3 flex items-center gap-1">
                    <Check className="w-3 h-3" /> You qualify for free standard
                    shipping!
                  </p>
                )}
              </div>

              {/* Send Button – mobile only */}
              <div className="lg:hidden">
                <SendButton
                  onSend={handleSend}
                  total={orderTotal}
                  shake={shake}
                />
              </div>
            </div>

            {/* ── Right: Order Summary ── */}
            <div className="space-y-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 sticky top-28">
                <h2 className="font-display text-lg text-white mb-5">
                  Order Summary
                </h2>

                {/* Items */}
                <div className="space-y-4 mb-6">
                  {cart.items.map((item) => {
                    const price =
                      item.product.base_price +
                      (item.variant?.price_adjustment || 0);
                    const img =
                      item.product.images.find((i) => i.is_primary) ||
                      item.product.images[0];
                    return (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-3"
                      >
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-white/5 flex-shrink-0 border border-white/10">
                          <Image
                            src={img?.url || "/watch-placeholder.jpg"}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-white text-[10px] rounded-full flex items-center justify-center font-semibold">
                            {item.quantity}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-400 uppercase tracking-wider">
                            {item.product.brand.name}
                          </p>
                          <p className="text-sm text-white truncate">
                            {item.product.name}
                          </p>
                          {item.variant && (
                            <p className="text-xs text-slate-500">
                              {item.variant.strap_material} /{" "}
                              {item.variant.strap_color}
                            </p>
                          )}
                        </div>
                        <p className="text-sm text-white whitespace-nowrap">
                          {formatPrice(price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-white">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  {cart.discount > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span>Discount ({cart.couponCode})</span>
                      <span className="text-green-400">
                        -{formatPrice(cart.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>Shipping</span>
                    <span className="text-white">
                      {shipping === 0 ? (
                        <span className="text-[#25D366]">Free</span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold border-t border-white/10 pt-3 mt-1">
                    <span className="text-white">Total</span>
                    <span className="text-gold font-display text-xl">
                      {formatPrice(orderTotal)}
                    </span>
                  </div>
                </div>

                {/* Send Button – desktop */}
                <div className="mt-6 hidden lg:block">
                  <SendButton
                    onSend={handleSend}
                    total={orderTotal}
                    shake={shake}
                  />
                </div>

                {/* Trust note */}
                <p className="text-xs text-slate-500 text-center mt-4 leading-relaxed">
                  🔒 Your order details are sent securely via WhatsApp. We
                  confirm within minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

// ─── Helper Components ──────────────────────────────────────────────────────

function Field({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-slate-300 text-sm mb-1.5 block">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "bg-white/5 border text-white placeholder:text-slate-500 focus:border-gold",
          error ? "border-red-500" : "border-white/20",
        )}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function ShippingOption({
  value,
  selected,
  onSelect,
  icon,
  title,
  subtitle,
  price,
}: {
  value: "standard" | "express";
  selected: string;
  onSelect: (v: "standard" | "express") => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  price: string;
}) {
  const isSelected = selected === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "w-full flex items-center justify-between p-4 border rounded-lg transition-all text-left",
        isSelected
          ? "border-gold bg-gold/10 text-white"
          : "border-white/15 text-slate-300 hover:border-white/30",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
            isSelected ? "border-gold bg-gold" : "border-slate-500",
          )}
        >
          {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
        </div>
        <span className={cn(isSelected ? "text-gold" : "text-slate-400")}>
          {icon}
        </span>
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      <p className="text-sm font-semibold text-gold">{price}</p>
    </button>
  );
}

function SendButton({
  onSend,
  total,
  shake,
}: {
  onSend: () => void;
  total: number;
  shake?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSend}
      style={shake ? { animation: "shake 0.5s ease" } : {}}
      className="w-full flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-[#25D366]/30 hover:shadow-xl text-sm tracking-wide"
    >
      <MessageCircle className="w-5 h-5" />
      <span>Send Order via WhatsApp</span>
      <span className="ml-1 opacity-75">· {formatPrice(total)}</span>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          15% { transform: translateX(-6px); }
          30% { transform: translateX(6px); }
          45% { transform: translateX(-5px); }
          60% { transform: translateX(5px); }
          75% { transform: translateX(-3px); }
          90% { transform: translateX(3px); }
        }
      `}</style>
    </button>
  );
}
