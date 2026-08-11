// @ts-nocheck
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { Check, ChevronRight, CreditCard, MapPin, Package } from "lucide-react";
import React, { useState } from "react";

type CheckoutStep = "shipping" | "payment" | "review" | "confirmation";

interface CheckoutFlowProps {
  onComplete?: (orderId: string) => void;
}

const SHIPPING_METHODS = [
  {
    id: "standard",
    name: "Standard Shipping",
    time: "5-7 business days",
    price: 200,
  },
  {
    id: "express",
    name: "Express Shipping",
    time: "2-3 business days",
    price: 700,
  },
];

export function CheckoutFlow({ onComplete }: CheckoutFlowProps) {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("shipping");
  const [shippingData, setShippingData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
  });
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentData, setPaymentData] = useState({
    cardName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("card");

  const cartItems = useStore((state) => state.cartItems);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const shippingCost =
    shippingMethod === "express"
      ? 700
      : cartTotal >= 5000
        ? 0
        : 200;
  const total = cartTotal + shippingCost;

  const steps = [
    { id: "shipping", name: "Shipping", icon: MapPin },
    { id: "payment", name: "Payment", icon: CreditCard },
    { id: "review", name: "Review", icon: Package },
    { id: "confirmation", name: "Confirmation", icon: Check },
  ];

  const handleShippingSubmit = () => {
    if (
      shippingData.fullName &&
      shippingData.email &&
      shippingData.address &&
      shippingData.city &&
      shippingData.state &&
      shippingData.zipCode
    ) {
      setCurrentStep("payment");
    }
  };

  const handlePaymentSubmit = () => {
    if (paymentMethod === "card" && paymentData.cardNumber) {
      setCurrentStep("review");
    } else if (paymentMethod === "paypal") {
      setCurrentStep("review");
    }
  };

  const handlePlaceOrder = () => {
    const orderId = `ORD-${Date.now()}`;
    setCurrentStep("confirmation");
    onComplete?.(orderId);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-12">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive =
              steps.findIndex((s) => s.id === currentStep) >= idx;
            const isCurrent = step.id === currentStep;

            return (
              <React.Fragment key={step.id}>
                <div
                  className={cn(
                    "flex flex-col items-center transition-all duration-300",
                    isCurrent && "scale-110",
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300",
                      isActive
                        ? "bg-gold/20 border-gold text-gold"
                        : "border-slate-600 text-slate-400",
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={cn(
                      "text-xs font-semibold mt-2 transition-colors duration-300",
                      isCurrent
                        ? "text-gold"
                        : isActive
                          ? "text-white"
                          : "text-slate-600",
                    )}
                  >
                    {step.name}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-1 mx-2 transition-all duration-300",
                      isActive ? "bg-gold/50" : "bg-slate-700",
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {currentStep === "shipping" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              <h2 className="text-2xl font-bold text-white">
                Shipping Address
              </h2>

              <div className="space-y-4">
                <div>
                  <Label className="text-slate-300">Full Name</Label>
                  <Input
                    value={shippingData.fullName}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        fullName: e.target.value,
                      })
                    }
                    placeholder="John Doe"
                    className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">Email</Label>
                    <Input
                      type="email"
                      value={shippingData.email}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          email: e.target.value,
                        })
                      }
                      placeholder="john@example.com"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">Phone</Label>
                    <Input
                      type="tel"
                      value={shippingData.phone}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="+1 (555) 000-0000"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-slate-300">Address</Label>
                  <Input
                    value={shippingData.address}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        address: e.target.value,
                      })
                    }
                    placeholder="123 Main Street"
                    className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">City</Label>
                    <Input
                      value={shippingData.city}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          city: e.target.value,
                        })
                      }
                      placeholder="New York"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">State</Label>
                    <Input
                      value={shippingData.state}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          state: e.target.value,
                        })
                      }
                      placeholder="NY"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">ZIP Code</Label>
                    <Input
                      value={shippingData.zipCode}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          zipCode: e.target.value,
                        })
                      }
                      placeholder="10001"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">Country</Label>
                    <Select value={shippingData.country}>
                      <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="GB">United Kingdom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator className="bg-slate-700" />

              <div className="space-y-3">
                <div className="mb-2">
                  <h3 className="text-lg font-semibold text-white">
                    Shipping Method
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Standard shipping is free on orders over {formatPrice(5000)}
                  </p>
                </div>
                <RadioGroup
                  value={shippingMethod}
                  onValueChange={setShippingMethod}
                >
                  {SHIPPING_METHODS.map((method) => (
                    <div
                      key={method.id}
                      className="flex items-center space-x-3 p-4 rounded-lg border border-slate-700 hover:border-gold/50 transition-colors cursor-pointer"
                    >
                      <RadioGroupItem value={method.id} className="text-gold" />
                      <div className="flex-1">
                        <div className="font-medium text-white">
                          {method.name}
                        </div>
                        <div className="text-sm text-slate-400">
                          {method.time}
                        </div>
                      </div>
                      <div className="text-lg font-bold text-gold">
                        +{formatPrice(method.price)}
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <Button
                onClick={handleShippingSubmit}
                className="w-full bg-gold hover:bg-yellow-400 text-black font-semibold py-6 rounded-lg transition-all"
              >
                Continue to Payment
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}

          {currentStep === "payment" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              <h2 className="text-2xl font-bold text-white">Payment Method</h2>

              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-slate-700 hover:border-gold/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="card" className="text-gold" />
                  <div className="flex-1">
                    <div className="font-medium text-white">Credit Card</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-slate-700 hover:border-gold/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="paypal" className="text-gold" />
                  <div className="flex-1">
                    <div className="font-medium text-white">PayPal</div>
                  </div>
                </div>
              </RadioGroup>

              {paymentMethod === "card" && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-300">Cardholder Name</Label>
                    <Input
                      value={paymentData.cardName}
                      onChange={(e) =>
                        setPaymentData({
                          ...paymentData,
                          cardName: e.target.value,
                        })
                      }
                      placeholder="John Doe"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <Label className="text-slate-300">Card Number</Label>
                    <Input
                      value={paymentData.cardNumber}
                      onChange={(e) =>
                        setPaymentData({
                          ...paymentData,
                          cardNumber: e.target.value,
                        })
                      }
                      placeholder="1234 5678 9012 3456"
                      className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-300">Expiry Date</Label>
                      <Input
                        value={paymentData.expiryDate}
                        onChange={(e) =>
                          setPaymentData({
                            ...paymentData,
                            expiryDate: e.target.value,
                          })
                        }
                        placeholder="MM/YY"
                        className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 font-mono"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-300">CVV</Label>
                      <Input
                        value={paymentData.cvv}
                        onChange={(e) =>
                          setPaymentData({
                            ...paymentData,
                            cvv: e.target.value,
                          })
                        }
                        placeholder="123"
                        className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  onClick={() => setCurrentStep("shipping")}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800/50 rounded-lg transition-all py-6 font-semibold"
                >
                  Back
                </Button>
                <Button
                  onClick={handlePaymentSubmit}
                  className="flex-1 bg-gold hover:bg-yellow-400 text-black font-semibold py-6 rounded-lg transition-all"
                >
                  Review Order
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          )}

          {currentStep === "review" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              <h2 className="text-2xl font-bold text-white">Order Review</h2>

              <div className="space-y-4">
                <div className="rounded-lg border border-slate-700 p-4 bg-slate-900/30">
                  <h3 className="font-semibold text-white mb-3">
                    Shipping Information
                  </h3>
                  <div className="text-sm text-slate-300 space-y-1">
                    <p>{shippingData.fullName}</p>
                    <p>{shippingData.address}</p>
                    <p>
                      {shippingData.city}, {shippingData.state}{" "}
                      {shippingData.zipCode}
                    </p>
                    <p className="text-gold font-medium mt-3">
                      {
                        SHIPPING_METHODS.find((m) => m.id === shippingMethod)
                          ?.name
                      }
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-700 p-4 bg-slate-900/30">
                  <h3 className="font-semibold text-white mb-3">
                    Payment Method
                  </h3>
                  <div className="text-sm text-slate-300">
                    {paymentMethod === "card"
                      ? `Credit Card ending in ${paymentData.cardNumber.slice(-4)}`
                      : "PayPal"}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={() => setCurrentStep("payment")}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800/50 rounded-lg transition-all py-6 font-semibold"
                >
                  Back
                </Button>
                <Button
                  onClick={handlePlaceOrder}
                  className="flex-1 bg-gold hover:bg-yellow-400 text-black font-semibold py-6 rounded-lg transition-all"
                >
                  Place Order
                </Button>
              </div>
            </div>
          )}

          {currentStep === "confirmation" && (
            <div className="space-y-6 text-center animate-in fade-in scale-in-95 duration-300">
              <div className="flex justify-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gold/20 border-2 border-gold">
                  <Check className="h-8 w-8 text-gold" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Order Confirmed!
                </h2>
                <p className="text-slate-400">
                  Thank you for your purchase. Your order has been confirmed.
                </p>
              </div>
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
                <p className="text-slate-400 text-sm mb-2">Order ID</p>
                <p className="text-2xl font-mono font-bold text-gold">
                  ORD-{Date.now()}
                </p>
              </div>
              <Button
                onClick={() => (window.location.href = "/")}
                className="w-full bg-gold hover:bg-yellow-400 text-black font-semibold py-6 rounded-lg transition-all"
              >
                Continue Shopping
              </Button>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Order Summary</h3>

            <div className="max-h-64 overflow-y-auto space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between text-sm text-slate-300"
                >
                  <div>
                    {item.name} x {item.quantity}
                  </div>
                  <div className="text-gold font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <Separator className="bg-slate-700" />

            <div className="space-y-3">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span className="text-white">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Shipping</span>
                <span className="text-white">{formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Tax</span>
                <span className="text-white">{formatPrice(total * 0.08)}</span>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-white">Total</span>
              <span className="text-2xl font-bold text-gold">
                {formatPrice(total + total * 0.08)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
