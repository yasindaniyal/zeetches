"use client";

import {
  CheckCircle,
  Image as ImageIcon,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

export default function AdminFixImagesPage() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFixImages = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/fix-images", {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setResult({ success: true, count: data.fixedCount });
      } else {
        setResult({ success: false, error: "Failed to run fixer script." });
      }
    } catch (err) {
      setResult({ success: false, error: "Network error occurred." });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Top Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">
          Image URL Repair
        </h2>
        <p className="text-gray-400 mt-1">
          Audit and update broken Pexels watch links automatically.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#45f3ff]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-[#45f3ff]/10 text-[#45f3ff] rounded-2xl">
            <ImageIcon className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Automated Repair Script
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Due to CDN changes, legacy Pexels watch photo URLs in the database
              return 404. Running this script scans all products, identifies
              pexels.com links, and replaces them with ultra-high-resolution,
              fully-operational Unsplash watch photos.
            </p>
          </div>
        </div>

        {/* Results section */}
        {result && (
          <div
            className={`p-3 rounded-xl border ${
              result.success
                ? "bg-emerald-950/20 text-emerald-300 border-emerald-500/20"
                : "bg-rose-950/20 text-rose-300 border-rose-500/20"
            }`}
          >
            {result.success ? (
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  Success! Cleaned up and updated{" "}
                  <strong className="text-white font-bold">
                    {result.count}
                  </strong>{" "}
                  legacy broken URLs.
                </span>
              </div>
            ) : (
              <div>Error: {result.error}</div>
            )}
          </div>
        )}

        {/* Action button */}
        <div className="border-t border-[#45f3ff]/10 pt-6 flex justify-end">
          <button
            onClick={handleFixImages}
            disabled={running}
            className="px-6 py-3 bg-[#45f3ff] hover:bg-[#39d0db] disabled:opacity-50 text-black font-semibold rounded-lg flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-[#45f3ff]/20 text-sm"
          >
            {running ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Executing Repair...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Run Repair Script
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
