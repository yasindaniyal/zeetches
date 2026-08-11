"use client";

import {
  ChevronDown,
  ChevronRight,
  Loader2,
  Package,
  RefreshCcw,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useState } from "react";

type Order = {
  id: string;
  order_number: string;
  status: string;
  subtotal?: string | number;
  discount?: string | number;
  shipping_cost?: string | number;
  tax?: string | number;
  total: string | number;
  payment_method?: string;
  payment_status?: string;
  notes?: string;
  created_at: string;
  shipping_address?: any;
  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  };
  items?: {
    id: string;
    quantity: number;
    unit_price: number;
    product?: { name: string };
    variant?: { strap_color?: string; dial_color?: string };
  }[];
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  processing: "bg-blue-500/10 text-blue-300 border border-blue-500/20",
  shipped: "bg-purple-500/10 text-purple-300 border border-purple-500/20",
  delivered: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  cancelled: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
  refunded: "bg-gray-500/10 text-gray-400 border border-gray-700",
};

const ALL_STATUSES = [
  "all",
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

function customerName(order: Order) {
  if (order.user) {
    const full =
      `${order.user.first_name || ""} ${order.user.last_name || ""}`.trim();
    return full || order.user.email || "Registered User";
  }
  if (order.shipping_address?.firstName) {
    return `${order.shipping_address.firstName} ${order.shipping_address.lastName || ""}`.trim();
  }
  return "Guest Customer";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [detailModalOrder, setDetailModalOrder] = useState<Order | null>(null);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        setDetailModalOrder((prev) =>
          prev && prev.id === orderId ? { ...prev, status: newStatus } : prev
        );
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating order status");
    } finally {
      setUpdatingId(null);
    }
  };

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || []);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 15000); // silent auto-refresh every 15 seconds
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      (o.order_number && o.order_number.toLowerCase().includes(q)) ||
      customerName(o).toLowerCase().includes(q) ||
      o.status.includes(q);
    return matchesStatus && matchesSearch;
  });

  // Summary stats
  const totalRevenue = orders.reduce(
    (s, o) => s + parseFloat(String(o.total || 0)),
    0,
  );
  const byStatus = (status: string) =>
    orders.filter((o) => o.status === status).length;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#45f3ff] animate-spin" />
        <p className="text-gray-400">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Orders
          </h2>
          <p className="text-gray-400 mt-1">
            Track, review, and manage all customer orders in real time.
          </p>
        </div>
        <button
          onClick={() => fetchOrders()}
          className="flex items-center gap-2 px-4 py-2 bg-[#1f2833] border border-[#45f3ff]/20 text-[#45f3ff] rounded-lg hover:bg-[#45f3ff]/10 transition-all text-sm font-semibold"
        >
          <RefreshCcw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Total Orders",
            value: orders.length,
            color: "text-[#45f3ff]",
          },
          {
            label: "Revenue",
            value: `Rs. ${Math.round(totalRevenue).toLocaleString("en-PK")}`,
            color: "text-emerald-400",
          },
          {
            label: "Pending",
            value: byStatus("pending"),
            color: "text-amber-400",
          },
          {
            label: "Delivered",
            value: byStatus("delivered"),
            color: "text-emerald-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-xl p-4 hover:border-[#45f3ff]/30 transition-all"
          >
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              {stat.label}
            </p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-3 rounded-xl flex flex-col sm:flex-row gap-3 items-center">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search order ID or customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] text-sm placeholder-gray-500"
          />
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide transition-all ${
                statusFilter === s
                  ? "bg-[#45f3ff] text-black"
                  : "bg-[#121824] text-gray-400 hover:text-white border border-gray-700"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="ml-auto text-sm text-gray-400 whitespace-nowrap">
          <span className="text-white font-semibold">
            {filteredOrders.length}
          </span>{" "}
          orders
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              {orders.length === 0
                ? "No orders placed yet. They will appear here once customers check out."
                : "No orders match your search or filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#45f3ff]/10 text-xs uppercase tracking-wider text-gray-400 bg-[#121824]/50">
                  <th className="px-6 py-4 font-semibold w-6" />
                  <th className="px-6 py-4 font-semibold">Order #</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Items</th>
                  <th className="px-6 py-4 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#45f3ff]/5 text-sm">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedId === order.id;
                  const dateStr = new Date(order.created_at).toLocaleDateString(
                    undefined,
                    { year: "numeric", month: "short", day: "numeric" },
                  );
                  const items = order.items || [];
                  const statusStyle =
                    STATUS_STYLES[order.status] ||
                    "bg-gray-700/20 text-gray-400 border border-gray-700";

                  return (
                    <>
                      <tr
                        key={order.id}
                        onClick={() =>
                          setExpandedId(isExpanded ? null : order.id)
                        }
                        className="hover:bg-[#121824]/40 transition-colors cursor-pointer"
                      >
                        <td className="pl-6 py-4 text-gray-500">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-[#45f3ff]" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-[#45f3ff]">
                          {order.order_number ||
                            order.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-xs">
                          {dateStr}
                        </td>
                        <td className="px-6 py-4 font-medium text-white">
                          {customerName(order)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${statusStyle}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400">
                          {items.length > 0 ? (
                            <span className="flex items-center gap-1">
                              <Package className="w-3.5 h-3.5" />
                              {items.length} item{items.length !== 1 ? "s" : ""}
                            </span>
                          ) : (
                            <span className="text-gray-600 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-white">
                          Rs.{" "}
                          {Math.round(
                            parseFloat(String(order.total || 0)),
                          ).toLocaleString("en-PK")}
                        </td>
                      </tr>

                      {/* Expandable Row */}
                      {isExpanded && (
                        <tr
                          key={`${order.id}-detail`}
                          className="bg-[#121824]/60"
                        >
                          <td colSpan={7} className="px-8 py-4">
                            <div className="flex flex-col gap-6">
                              <div className="grid md:grid-cols-2 gap-6">
                                {/* Shipping Info */}
                                <div>
                                  <p className="text-[10px] uppercase tracking-widest text-[#45f3ff] font-semibold mb-2">
                                    Shipping Address
                                  </p>
                                  {order.shipping_address ? (
                                    <div className="text-sm text-gray-300 space-y-0.5">
                                      <p className="font-semibold text-white">
                                        {order.shipping_address.firstName}{" "}
                                        {order.shipping_address.lastName}
                                      </p>
                                      <p>{order.shipping_address.street}</p>
                                      {order.shipping_address.apartment && (
                                        <p>{order.shipping_address.apartment}</p>
                                      )}
                                      <p>
                                        {order.shipping_address.city},{" "}
                                        {order.shipping_address.province}
                                        {order.shipping_address.postalCode
                                          ? ` ${order.shipping_address.postalCode}`
                                          : ""}
                                      </p>
                                      {order.shipping_address.email && (
                                        <p className="text-gray-400 text-xs pt-1">
                                          {order.shipping_address.email}
                                        </p>
                                      )}
                                      {order.shipping_address.phone && (
                                        <p className="text-gray-400 text-xs">
                                          {order.shipping_address.phone}
                                        </p>
                                      )}
                                    </div>
                                  ) : order.user ? (
                                    <div className="text-sm text-gray-300 space-y-0.5">
                                      <p className="font-semibold text-white">
                                        {order.user.first_name}{" "}
                                        {order.user.last_name}
                                      </p>
                                      <p className="text-gray-400 text-xs">
                                        {order.user.email}
                                      </p>
                                      <p className="text-gray-600 text-xs italic">
                                        Shipping details not stored separately
                                      </p>
                                    </div>
                                  ) : (
                                    <p className="text-gray-500 text-xs italic">
                                      No address information available
                                    </p>
                                  )}
                                </div>

                                {/* Order Items */}
                                <div>
                                  <p className="text-[10px] uppercase tracking-widest text-[#45f3ff] font-semibold mb-2">
                                    Order Items
                                  </p>
                                  {items.length > 0 ? (
                                    <div className="space-y-2">
                                      {items.map((item, i) => (
                                        <div
                                          key={item.id || i}
                                          className="flex justify-between items-center text-sm text-gray-300 border-b border-gray-800 pb-1"
                                        >
                                          <div>
                                            <p className="text-white font-medium">
                                              {item.product?.name ||
                                                "Unknown Product"}
                                            </p>
                                            {item.variant && (
                                              <p className="text-xs text-gray-500">
                                                {item.variant.strap_color} /{" "}
                                                {item.variant.dial_color}
                                              </p>
                                            )}
                                          </div>
                                          <div className="text-right">
                                            <p className="text-gray-400 text-xs">
                                              × {item.quantity}
                                            </p>
                                            <p className="font-semibold text-white">
                                              Rs.{" "}
                                              {Math.round(
                                                item.unit_price * item.quantity,
                                              ).toLocaleString("en-PK")}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-gray-500 text-xs italic">
                                      Item breakdown not available (order placed
                                      via client-side checkout).
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Action Bar (CTAs) */}
                              <div className="border-t border-[#45f3ff]/10 pt-4 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs text-gray-400 mr-1">Quick Actions:</span>
                                  {order.status === "pending" && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateOrderStatus(order.id, "processing");
                                      }}
                                      disabled={updatingId === order.id}
                                      className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs rounded font-semibold border border-blue-500/30 transition-colors disabled:opacity-50"
                                    >
                                      Mark as Processing
                                    </button>
                                  )}
                                  {order.status === "processing" && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateOrderStatus(order.id, "shipped");
                                      }}
                                      disabled={updatingId === order.id}
                                      className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs rounded font-semibold border border-purple-500/30 transition-colors disabled:opacity-50"
                                    >
                                      Mark as Shipped
                                    </button>
                                  )}
                                  {order.status === "shipped" && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateOrderStatus(order.id, "delivered");
                                      }}
                                      disabled={updatingId === order.id}
                                      className="px-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs rounded font-semibold border border-emerald-500/30 transition-colors disabled:opacity-50"
                                    >
                                      Mark as Delivered
                                    </button>
                                  )}
                                  {order.status !== "cancelled" && order.status !== "delivered" && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateOrderStatus(order.id, "cancelled");
                                      }}
                                      disabled={updatingId === order.id}
                                      className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs rounded font-semibold border border-rose-500/30 transition-colors disabled:opacity-50"
                                    >
                                      Cancel Order
                                    </button>
                                  )}
                                  <select
                                    value={order.status}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      updateOrderStatus(order.id, e.target.value);
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    disabled={updatingId === order.id}
                                    className="px-2.5 py-1 bg-[#121824] border border-gray-700 text-xs rounded text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] cursor-pointer"
                                  >
                                    {ALL_STATUSES.filter(s => s !== "all").map(status => (
                                      <option key={status} value={status}>{status.toUpperCase()}</option>
                                    ))}
                                  </select>
                                  {updatingId === order.id && (
                                    <Loader2 className="w-3.5 h-3.5 text-[#45f3ff] animate-spin ml-2" />
                                  )}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDetailModalOrder(order);
                                  }}
                                  className="px-4 py-1.5 bg-[#45f3ff]/10 hover:bg-[#45f3ff]/20 text-[#45f3ff] text-xs rounded font-semibold border border-[#45f3ff]/30 transition-colors"
                                >
                                  View Full Order Detail
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#121824] border border-[#45f3ff]/20 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#45f3ff]/10 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white font-display">
                  Order Details
                </h3>
                <p className="text-xs font-mono text-[#45f3ff] mt-1">
                  ID: {detailModalOrder.order_number || detailModalOrder.id}
                </p>
              </div>
              <button
                onClick={() => setDetailModalOrder(null)}
                className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-full transition-colors text-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase text-gray-500 font-semibold mb-1">
                    Order Date
                  </p>
                  <p className="text-white">
                    {new Date(detailModalOrder.created_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-gray-500 font-semibold mb-1">
                    Order Status
                  </p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      STATUS_STYLES[detailModalOrder.status] || ""
                    }`}
                  >
                    {detailModalOrder.status}
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-[#45f3ff]/5">
                {/* Shipping Details */}
                <div>
                  <p className="text-[10px] uppercase text-[#45f3ff] font-semibold mb-2 tracking-wider">
                    Shipping Details
                  </p>
                  {detailModalOrder.shipping_address ? (
                    <div className="text-gray-300 space-y-1">
                      <p className="font-semibold text-white">
                        {detailModalOrder.shipping_address.firstName}{" "}
                        {detailModalOrder.shipping_address.lastName}
                      </p>
                      <p>{detailModalOrder.shipping_address.street}</p>
                      {detailModalOrder.shipping_address.apartment && (
                        <p>{detailModalOrder.shipping_address.apartment}</p>
                      )}
                      <p>
                        {detailModalOrder.shipping_address.city},{" "}
                        {detailModalOrder.shipping_address.province}{" "}
                        {detailModalOrder.shipping_address.postalCode}
                      </p>
                      <p className="text-xs text-gray-400 pt-1">
                        Email: {detailModalOrder.shipping_address.email}
                      </p>
                      <p className="text-xs text-gray-400">
                        Phone: {detailModalOrder.shipping_address.phone}
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No address provided</p>
                  )}
                </div>

                {/* Payment Information */}
                <div>
                  <p className="text-[10px] uppercase text-[#45f3ff] font-semibold mb-2 tracking-wider">
                    Payment Info
                  </p>
                  <div className="text-gray-300 space-y-1">
                    <p>
                      Method:{" "}
                      <span className="text-white font-semibold capitalize">
                        {detailModalOrder.payment_method}
                      </span>
                    </p>
                    <p>
                      Status:{" "}
                      <span className="text-white capitalize">
                        {detailModalOrder.payment_status || "Pending"}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 pt-2 italic">
                      Notes: {detailModalOrder.notes || "None"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="pt-4 border-t border-[#45f3ff]/5">
                <p className="text-[10px] uppercase text-[#45f3ff] font-semibold mb-3 tracking-wider">
                  Items List
                </p>
                <div className="space-y-3 bg-[#121824]/40 border border-border/20 rounded-lg p-4">
                  {detailModalOrder.items && detailModalOrder.items.length > 0 ? (
                    detailModalOrder.items.map((item, i) => (
                      <div
                        key={item.id || i}
                        className="flex justify-between items-center text-sm border-b border-gray-800/50 last:border-b-0 pb-2 last:pb-0"
                      >
                        <div>
                          <p className="text-white font-medium">
                            {item.product?.name || "Unknown Product"}
                          </p>
                          {item.variant && (
                            <p className="text-xs text-gray-500">
                              {item.variant.strap_color} / {item.variant.dial_color}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">× {item.quantity}</p>
                          <p className="font-semibold text-white">
                            Rs. {Math.round(item.unit_price * item.quantity).toLocaleString("en-PK")}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 italic">No item breakdown available.</p>
                  )}
                </div>
              </div>

              {/* Order Financials */}
              <div className="pt-4 border-t border-[#45f3ff]/5 flex justify-end">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span className="text-white">
                      Rs. {Math.round(Number(detailModalOrder.subtotal || 0)).toLocaleString("en-PK")}
                    </span>
                  </div>
                  {Number(detailModalOrder.discount) > 0 && (
                    <div className="flex justify-between text-rose-400">
                      <span>Discount</span>
                      <span>
                        -Rs. {Math.round(Number(detailModalOrder.discount)).toLocaleString("en-PK")}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-400">
                    <span>Shipping</span>
                    <span className="text-white">
                      Rs. {Math.round(Number(detailModalOrder.shipping_cost || 0)).toLocaleString("en-PK")}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Tax</span>
                    <span className="text-white">
                      Rs. {Math.round(Number(detailModalOrder.tax || 0)).toLocaleString("en-PK")}
                    </span>
                  </div>
                  <div className="border-t border-[#45f3ff]/10 pt-2 flex justify-between text-sm font-bold text-white">
                    <span>Total Paid</span>
                    <span className="text-[#45f3ff]">
                      Rs. {Math.round(Number(detailModalOrder.total || 0)).toLocaleString("en-PK")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#45f3ff]/10 flex justify-end gap-3">
              <button
                onClick={() => setDetailModalOrder(null)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
