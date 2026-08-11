"use client";

import {
  AlertTriangle,
  ArrowRight,
  Coins,
  Image as ImageIcon,
  Layers,
  Loader2,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/admin/products");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#45f3ff] animate-spin" />
        <p className="text-gray-400">Loading dashboard analytics...</p>
      </div>
    );
  }

  const products = data?.products || [];
  const activeProducts = products.filter((p: any) => p.is_active !== false);
  const totalProducts = activeProducts.length;

  const orders = data?.orders || [];
  const totalOrders = orders.length;

  let totalStock = 0;
  let lowStockCount = 0;
  let totalValue = 0;

  activeProducts.forEach((p: any) => {
    p.variants?.forEach((v: any) => {
      totalStock += v.inventory_quantity;
      if (v.inventory_quantity <= v.low_stock_threshold) {
        lowStockCount++;
      }
      totalValue +=
        (p.base_price + (v.price_adjustment || 0)) * v.inventory_quantity;
    });
  });

  // Calculate revenue — exclude cancelled, refunded, and pending orders
  const EXCLUDED_STATUSES = ["cancelled", "refunded", "pending"];
  const revenueOrders = orders.filter(
    (o: any) => !EXCLUDED_STATUSES.includes(o.status),
  );
  const totalRevenue = revenueOrders.reduce(
    (sum: number, o: any) => sum + parseFloat(o.total || 0),
    0,
  );

  // Count broken images (contains pexels)
  const brokenImagesCount = products.filter((p: any) =>
    p.images?.some((img: any) => img.url.includes("pexels.com")),
  ).length;

  const stats = [
    {
      label: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "text-[#45f3ff]",
      bg: "bg-[#45f3ff]/10",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-[#45f3ff]",
      bg: "bg-[#45f3ff]/10",
    },
    {
      label: "Store Revenue",
      value: `Rs. ${Math.round(totalRevenue).toLocaleString("en-PK")}`,
      icon: Coins,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Low Stock Alerts",
      value: lowStockCount,
      icon: AlertTriangle,
      color: lowStockCount > 0 ? "text-amber-400" : "text-gray-400",
      bg: lowStockCount > 0 ? "bg-amber-500/10" : "bg-gray-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">
          Overview Dashboard
        </h2>
        <p className="text-gray-400 mt-2">
          Real-time status of your store inventory, sales, and collections.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;

          return (
            <div
              key={i}
              className="
                bg-[#1f2833]
                border border-[#45f3ff]/10
                rounded-2xl
                p-5
                flex items-center justify-between
                min-w-0
                transition-all duration-300
                hover:border-[#45f3ff]/30
                hover:-translate-y-1
                hover:shadow-[0_0_20px_rgba(69,243,255,0.15)]
              "
            >
              <div className="flex-1 min-w-0">
                <span className="block text-sm text-gray-400 font-medium mb-1">
                  {stat.label}
                </span>

                <h3 className="text-xl md:text-2xl font-bold text-white break-words">
                  {stat.value}
                </h3>
              </div>

              <div
                className={`
                  flex-shrink-0
                  ml-4
                  p-3
                  rounded-xl
                  ${stat.bg}
                  ${stat.color}
                `}
              >
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[#45f3ff]/10 pb-4">
          <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-[#45f3ff]" />
            Recent Orders Feed
          </h3>
          <span className="text-xs uppercase tracking-widest text-[#45f3ff] font-semibold bg-[#45f3ff]/10 px-3 py-1 rounded-full">
            Realtime DB Feed
          </span>
        </div>

        <div className="overflow-x-auto">
          {orders.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#45f3ff]/10 text-xs uppercase tracking-wider text-gray-400">
                  <th className="py-3 font-semibold">Order ID</th>
                  <th className="py-3 font-semibold">Date</th>
                  <th className="py-3 font-semibold">Customer</th>
                  <th className="py-3 font-semibold">Status</th>
                  <th className="py-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#45f3ff]/5 text-sm text-gray-300">
                {orders.slice(0, 5).map((order: any) => {
                  const dateStr = new Date(order.created_at).toLocaleDateString(
                    undefined,
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    },
                  );
                  const customerName = order.user
                    ? `${order.user.first_name || ""} ${order.user.last_name || ""}`.trim() ||
                      order.user.email
                    : order.shipping_address?.firstName
                      ? `${order.shipping_address.firstName} ${order.shipping_address.lastName || ""}`.trim()
                      : "Guest Customer";

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#121824]/20 transition-colors"
                    >
                      <td className="py-4 font-mono font-bold text-[#45f3ff]">
                        {order.order_number}
                      </td>
                      <td className="py-4 text-xs text-gray-400">{dateStr}</td>
                      <td className="py-4 font-medium text-white">
                        {customerName}
                      </td>
                      <td className="py-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                            order.status === "delivered"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : order.status === "cancelled"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-gold/10 text-gold border border-gold/20"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 text-right font-semibold text-white">
                        Rs.{" "}
                        {Math.round(
                          parseFloat(order.total || 0),
                        ).toLocaleString("en-PK")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm border border-dashed border-gray-800 rounded-xl">
              No orders placed in the database yet. Checkout requests will feed
              this list.
            </div>
          )}
        </div>
      </div>

      {/* Action shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shortcut 1 */}
        <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-6 rounded-2xl flex flex-col justify-between hover:border-[#45f3ff]/30 transition-all">
          <div>
            <div className="p-3 bg-[#45f3ff]/10 text-[#45f3ff] rounded-xl w-fit mb-4">
              <Plus className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-semibold text-white">Add New Watch</h4>
            <p className="text-sm text-gray-400 mt-1">
              Publish new watches, set sizes, colors, and stock levels.
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="text-xs font-semibold text-[#45f3ff] uppercase tracking-wider flex items-center gap-1 mt-4 hover:underline"
          >
            Create Product <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Shortcut 2 — Orders */}
        <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-6 rounded-2xl flex flex-col justify-between hover:border-[#45f3ff]/30 transition-all">
          <div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit mb-4">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-semibold text-white">Order Tracking</h4>
            <p className="text-sm text-gray-400 mt-1">
              {totalOrders > 0
                ? `${totalOrders} order${totalOrders !== 1 ? "s" : ""} in the system. Review status, shipping, and item details.`
                : "No orders yet. They will appear here once customers place an order."}
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1 mt-4 hover:underline"
          >
            View All Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Shortcut 3 */}
        <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-6 rounded-2xl flex flex-col justify-between hover:border-[#45f3ff]/30 transition-all">
          <div>
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl w-fit mb-4">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-semibold text-white">
              Inventory Controls
            </h4>
            <p className="text-sm text-gray-400 mt-1">
              Quick adjustment for stock levels across all watch variants.
            </p>
          </div>
          <Link
            href="/admin/inventory"
            className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1 mt-4 hover:underline"
          >
            Manage Stock <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Shortcut 4 */}
        <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-6 rounded-2xl flex flex-col justify-between hover:border-[#45f3ff]/30 transition-all">
          <div>
            <div className="p-3 bg-[#45f3ff]/10 text-[#45f3ff] rounded-xl w-fit mb-4">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-semibold text-white">
              Fix Broken Images
            </h4>
            <p className="text-sm text-gray-400 mt-1">
              {brokenImagesCount > 0
                ? `${brokenImagesCount} products have broken Pexels images.`
                : "All products currently have stable image URLs."}
            </p>
          </div>
          <Link
            href="/admin/fix-images"
            className="text-xs font-semibold text-[#45f3ff] uppercase tracking-wider flex items-center gap-1 mt-4 hover:underline"
          >
            Run Image Fixer <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
