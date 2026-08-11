"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Calendar, CheckCircle, Package, Truck } from "lucide-react";
import { useState } from "react";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  date: string;
  status: "confirmed" | "processing" | "shipped" | "delivered";
  total: number;
  items: OrderItem[];
  trackingNumber?: string;
  estimatedDelivery?: string;
}

interface OrderTrackingProps {
  orders?: Order[];
}

const STATUS_CONFIG = {
  confirmed: {
    color: "bg-blue-500/20 text-blue-400 border-blue-500/50",
    label: "Order Confirmed",
    icon: CheckCircle,
  },
  processing: {
    color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
    label: "Processing",
    icon: Package,
  },
  shipped: {
    color: "bg-purple-500/20 text-purple-400 border-purple-500/50",
    label: "Shipped",
    icon: Truck,
  },
  delivered: {
    color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    label: "Delivered",
    icon: CheckCircle,
  },
};

export function OrderTracking({ orders = [] }: OrderTrackingProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(
    orders[0] || null,
  );

  if (orders.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-6 text-center">
        <Package className="h-16 w-16 text-slate-600" />
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">No Orders Yet</h2>
          <p className="text-slate-400">You haven't placed any orders yet.</p>
        </div>
      </div>
    );
  }

  return (
    <Tabs defaultValue="all" className="space-y-6">
      <TabsList className="grid grid-cols-4 w-full bg-slate-900/50 border border-slate-700 rounded-lg p-1">
        <TabsTrigger
          value="all"
          className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
        >
          All Orders
        </TabsTrigger>
        <TabsTrigger
          value="processing"
          className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
        >
          Processing
        </TabsTrigger>
        <TabsTrigger
          value="shipped"
          className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
        >
          Shipped
        </TabsTrigger>
        <TabsTrigger
          value="delivered"
          className="text-white data-[state=active]:bg-gold/20 data-[state=active]:text-gold"
        >
          Delivered
        </TabsTrigger>
      </TabsList>

      <TabsContent value="all" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Orders List */}
          <div className="lg:col-span-1 space-y-3">
            {orders.map((order) => {
              const config = STATUS_CONFIG[order.status];
              const Icon = config.icon;

              return (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={cn(
                    "w-full text-left p-4 rounded-lg border-2 transition-all duration-300",
                    selectedOrder?.id === order.id
                      ? "bg-gold/10 border-gold"
                      : "bg-slate-900/50 border-slate-700 hover:border-gold/50",
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-white text-sm">
                        {order.id}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(order.date).toLocaleDateString()}
                      </p>
                    </div>
                    <Icon className={cn("h-4 w-4", config.color)} />
                  </div>
                  <p className="text-lg font-bold text-gold">
                    ${order.total.toLocaleString()}
                  </p>
                  <p
                    className={cn(
                      "text-xs mt-2 font-medium",
                      config.color.split(" text-")[1],
                    )}
                  >
                    {config.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Order Details */}
          {selectedOrder && (
            <div className="lg:col-span-2 bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              {/* Order Header */}
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {selectedOrder.id}
                    </h2>
                    <p className="text-sm text-slate-400">
                      Placed on{" "}
                      {new Date(selectedOrder.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    className={cn(
                      "border",
                      STATUS_CONFIG[selectedOrder.status].color,
                    )}
                  >
                    {STATUS_CONFIG[selectedOrder.status].label}
                  </Badge>
                </div>
              </div>

              <Separator className="bg-slate-700" />

              {/* Timeline */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                  Delivery Timeline
                </h3>
                <div className="space-y-4">
                  {["confirmed", "processing", "shipped", "delivered"].map(
                    (status, idx) => {
                      const isCompleted =
                        [
                          "confirmed",
                          "processing",
                          "shipped",
                          "delivered",
                        ].indexOf(selectedOrder.status) >= idx;
                      const isCurrent = selectedOrder.status === status;
                      const StatusIcon =
                        STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
                          .icon;

                      return (
                        <div key={status} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                                isCompleted
                                  ? "bg-gold/20 border-gold text-gold"
                                  : "border-slate-600 text-slate-600",
                              )}
                            >
                              <StatusIcon className="h-5 w-5" />
                            </div>
                            {idx < 3 && (
                              <div
                                className={cn(
                                  "w-1 h-12 my-1",
                                  isCompleted ? "bg-gold/50" : "bg-slate-700",
                                )}
                              />
                            )}
                          </div>
                          <div className="pt-1">
                            <p
                              className={cn(
                                "font-semibold",
                                isCompleted ? "text-gold" : "text-slate-400",
                              )}
                            >
                              {
                                STATUS_CONFIG[
                                  status as keyof typeof STATUS_CONFIG
                                ].label
                              }
                            </p>
                            {isCurrent && selectedOrder.estimatedDelivery && (
                              <p className="text-sm text-slate-400 flex items-center gap-1 mt-1">
                                <Calendar className="h-4 w-4" />
                                Est. {selectedOrder.estimatedDelivery}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>

              <Separator className="bg-slate-700" />

              {/* Tracking */}
              {selectedOrder.trackingNumber &&
                selectedOrder.status !== "confirmed" && (
                  <>
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-3">
                        Tracking Number
                      </h3>
                      <div className="bg-slate-950 border border-slate-600 rounded-lg p-4 font-mono text-gold">
                        {selectedOrder.trackingNumber}
                      </div>
                    </div>
                    <Separator className="bg-slate-700" />
                  </>
                )}

              {/* Items */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                  Items
                </h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-2 border-b border-slate-700 last:border-0"
                    >
                      <div>
                        <p className="text-white font-medium">{item.name}</p>
                        <p className="text-sm text-slate-400">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="text-gold font-semibold">
                        ${(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-slate-700" />

              {/* Summary */}
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-white">Total</span>
                  <span className="text-2xl font-bold text-gold">
                    ${selectedOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </TabsContent>

      {["processing", "shipped", "delivered"].map((status) => (
        <TabsContent key={status} value={status} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orders
              .filter((order) => order.status === status)
              .map((order) => {
                const config = STATUS_CONFIG[order.status];
                const Icon = config.icon;

                return (
                  <div
                    key={order.id}
                    className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-4 hover:border-gold/50 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-white">{order.id}</p>
                        <p className="text-sm text-slate-400">
                          {new Date(order.date).toLocaleDateString()}
                        </p>
                      </div>
                      <Icon className={cn("h-5 w-5", config.color)} />
                    </div>
                    <p className="text-2xl font-bold text-gold">
                      ${order.total.toLocaleString()}
                    </p>
                    {order.trackingNumber && (
                      <p className="text-xs font-mono text-slate-400">
                        Track: {order.trackingNumber}
                      </p>
                    )}
                  </div>
                );
              })}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
