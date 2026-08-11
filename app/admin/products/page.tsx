"use client";

import { Edit2, Loader2, Plus, Search, Trash2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminProductsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/admin/products");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to archive this product? This will hide it from the customer storefront but preserve historic purchase records.",
      )
    )
      return;
    setDeletingId(id);

    try {
      const res = await fetch(`/api/admin/products?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchProducts();
      } else {
        const errJson = await res.json();
        alert(`Archive failed: ${errJson.error}`);
      }
    } catch (err) {
      console.error("Archive error:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: true }),
      });
      if (res.ok) {
        await fetchProducts();
      } else {
        const errJson = await res.json();
        alert(`Restore failed: ${errJson.error}`);
      }
    } catch (err) {
      console.error("Restore error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#45f3ff] animate-spin" />
        <p className="text-gray-400">Loading catalog...</p>
      </div>
    );
  }

  const products = data?.products || [];
  const filteredProducts = products.filter(
    (p: any) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Products Catalog
          </h2>
          <p className="text-gray-400 mt-1">
            Manage, publish, archive, and update your luxury watches.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="px-5 py-2.5 bg-[#45f3ff] hover:bg-[#39d0db] text-black font-semibold rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-[#45f3ff]/10"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </Link>
      </div>

      {/* Control bar */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by name or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-500 text-sm"
          />
        </div>
        <div className="text-sm text-gray-400">
          Showing{" "}
          <span className="text-white font-semibold">
            {filteredProducts.length}
          </span>{" "}
          products
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#45f3ff]/10 text-xs uppercase tracking-wider text-gray-400 bg-[#121824]/50">
                <th className="px-6 py-4 font-semibold">Image</th>
                <th className="px-6 py-4 font-semibold">Product Name</th>
                <th className="px-6 py-4 font-semibold">Brand</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Status / Stock</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#45f3ff]/10">
              {filteredProducts.map((p: any) => {
                const primaryImage =
                  p.images?.find((img: any) => img.is_primary) || p.images?.[0];
                const totalStock =
                  p.variants?.reduce(
                    (acc: number, v: any) => acc + v.inventory_quantity,
                    0,
                  ) || 0;

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-[#121824]/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      {primaryImage ? (
                        <img
                          src={primaryImage.url}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover border border-[#45f3ff]/10 bg-black"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-[#121824] border border-gray-700 flex items-center justify-center text-gray-500 text-xs">
                          No Img
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                      <div className="flex flex-col">
                        <span>{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">{p.sku}</span>
                          {p.is_active === false && (
                            <span className="inline-block px-1.5 py-0.2 bg-rose-950/40 text-rose-400 border border-rose-500/20 text-[9px] uppercase tracking-wider font-semibold rounded">
                              Archived
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-300 whitespace-nowrap">
                      {p.brand?.name}
                    </td>
                    <td className="px-6 py-4 font-semibold text-white whitespace-nowrap">
                      $
                      {p.base_price.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {p.is_active !== false ? (
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            totalStock === 0
                              ? "bg-rose-950/30 text-rose-300 border border-rose-500/20"
                              : totalStock <= 5
                                ? "bg-amber-950/30 text-amber-300 border border-amber-500/20"
                                : "bg-emerald-950/30 text-emerald-300 border border-emerald-500/20"
                          }`}
                        >
                          {totalStock} in stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-950/30 text-gray-400 border border-gray-800">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-sm font-medium">
                      <div className="flex justify-end gap-3">
                        {p.is_active !== false ? (
                          <>
                            <Link
                              href={`/admin/products/${p.id}/edit`}
                              className="p-2 text-gray-400 hover:text-[#45f3ff] hover:bg-[#45f3ff]/10 rounded-lg transition-all"
                              title="Edit Product"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(p.id)}
                              disabled={deletingId === p.id}
                              className="p-2 text-gray-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-all disabled:opacity-50"
                              title="Archive Product"
                            >
                              {deletingId === p.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleRestore(p.id)}
                            className="p-2 text-gray-400 hover:text-emerald-400 hover:bg-emerald-950/20 rounded-lg transition-all flex items-center gap-1.5 text-xs font-semibold"
                            title="Restore Product"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Restore</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-8 text-gray-500 text-sm"
                  >
                    No products found matching your search.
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
