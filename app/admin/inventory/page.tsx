"use client";

import { Loader2, Minus, Plus, Save, Search } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/admin/inventory");
      if (res.ok) {
        const json = await res.json();
        setVariants(json.variants || []);
      }
    } catch (err) {
      console.error("Error loading inventory:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const adjustStock = (id: string, amount: number) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const newQty = Math.max(0, v.inventory_quantity + amount);
          return { ...v, inventory_quantity: newQty, isDirty: true };
        }
        return v;
      }),
    );
  };

  const saveStock = async (v: any) => {
    setSavingId(v.id);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: v.id,
          quantity: v.inventory_quantity,
        }),
      });

      if (res.ok) {
        setVariants((prev) =>
          prev.map((item) => {
            if (item.id === v.id) {
              return { ...item, isDirty: false };
            }
            return item;
          }),
        );
      } else {
        alert("Failed to update stock level");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving stock");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#45f3ff] animate-spin" />
        <p className="text-gray-400">Loading inventory stock database...</p>
      </div>
    );
  }

  const filteredVariants = variants.filter(
    (v: any) =>
      v.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.sku?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">
          Stock Control
        </h2>
        <p className="text-gray-400 mt-1">
          Manage, increment, and audit physical stock quantities.
        </p>
      </div>

      {/* Control bar */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-500 text-sm"
          />
        </div>
        <div className="text-sm text-gray-400">
          Showing{" "}
          <span className="text-white font-semibold">
            {filteredVariants.length}
          </span>{" "}
          variants
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#45f3ff]/10 text-xs uppercase tracking-wider text-gray-400 bg-[#121824]/50">
                <th className="px-6 py-4 font-semibold">SKU / Code</th>
                <th className="px-6 py-4 font-semibold">Watch Details</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-center">
                  Adjust Stock
                </th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#45f3ff]/10">
              {filteredVariants.map((v: any) => {
                const isOutOfStock = v.inventory_quantity === 0;
                const isLowStock =
                  v.inventory_quantity <= v.low_stock_threshold;

                const primaryImage = v.product?.images?.[0]?.url;

                return (
                  <tr
                    key={v.id}
                    className="hover:bg-[#121824]/30 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-[#45f3ff] text-sm whitespace-nowrap">
                      {v.sku}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {primaryImage ? (
                          <img
                            src={primaryImage}
                            alt={v.product?.name}
                            className="w-10 h-10 rounded-lg object-cover border border-[#45f3ff]/10 bg-black"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#121824] border border-gray-700 flex items-center justify-center text-gray-500 text-xs">
                            No Img
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-white text-sm">
                            {v.product?.name}
                          </div>
                          <div className="text-xs text-gray-400">
                            {v.dial_color} Dial • {v.strap_material} (
                            {v.strap_color})
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isOutOfStock
                            ? "bg-rose-950/30 text-rose-300 border border-rose-500/20"
                            : isLowStock
                              ? "bg-amber-950/30 text-amber-300 border border-amber-500/20"
                              : "bg-emerald-950/30 text-emerald-300 border border-emerald-500/20"
                        }`}
                      >
                        {v.inventory_quantity} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => adjustStock(v.id, -1)}
                          className="w-8 h-8 rounded-lg bg-[#121824] hover:bg-[#45f3ff]/10 hover:text-[#45f3ff] flex items-center justify-center border border-gray-700 transition-all font-bold text-gray-400"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-12 text-center font-bold text-white text-base">
                          {v.inventory_quantity}
                        </span>
                        <button
                          onClick={() => adjustStock(v.id, 1)}
                          className="w-8 h-8 rounded-lg bg-[#121824] hover:bg-[#45f3ff]/10 hover:text-[#45f3ff] flex items-center justify-center border border-gray-700 transition-all font-bold text-gray-400"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => saveStock(v)}
                        disabled={savingId === v.id || !v.isDirty}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          v.isDirty
                            ? "bg-[#45f3ff] hover:bg-[#39d0db] text-black border-transparent shadow-md shadow-[#45f3ff]/10"
                            : "bg-[#121824] text-gray-500 border-gray-800 cursor-not-allowed"
                        }`}
                      >
                        {savingId === v.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        Save Changes
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredVariants.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-gray-500 text-sm"
                  >
                    No variants found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
