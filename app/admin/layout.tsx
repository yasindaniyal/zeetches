"use client";

import {
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Skip layout rendering on the login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/inventory", label: "Inventory", icon: Layers },
    { href: "/admin/fix-images", label: "Fix Images", icon: ImageIcon },
  ];

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/admin/auth", {
        method: "DELETE",
      });
      if (response.ok) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] flex">
      {/* Sidebar */}
      <aside className="w-64 h-screen sticky top-0 bg-[#1f2833] border-r border-[#45f3ff]/10 flex flex-col justify-between shrink-0">
        <div>
          {/* Header */}
          <div className="p-6 border-b border-[#45f3ff]/10 flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#45f3ff] animate-pulse" />
            <div>
              <h1 className="font-bold text-lg text-white tracking-wider">
                WristWatche
              </h1>
              <span className="text-xs text-[#45f3ff] font-semibold tracking-widest uppercase">
                Admin Panel
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-[#45f3ff]/20 to-[#45f3ff]/5 text-white border-l-4 border-[#45f3ff]"
                      : "hover:bg-[#121824] hover:text-white text-gray-400"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isActive ? "text-[#45f3ff]" : ""}`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[#45f3ff]/10 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-400 hover:bg-[#121824] hover:text-white transition-all duration-300"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="w-5 h-5" />
              View Storefront
            </span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-all duration-300 text-left"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mx-auto">{children}</div>
      </main>
    </div>
  );
}
