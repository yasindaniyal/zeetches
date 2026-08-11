"use client";

import { ArrowLeft, ImageIcon, Loader2, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState("");
  const [customBrandName, setCustomBrandName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);

  // Watch specifications states
  const [movementType, setMovementType] = useState("automatic");
  const [caseSizeMm, setCaseSizeMm] = useState("");
  const [caseMaterial, setCaseMaterial] = useState("");
  const [glassType, setGlassType] = useState("");
  const [waterResistanceM, setWaterResistanceM] = useState("");
  const [dialColor, setDialColor] = useState("");
  const [strapMaterial, setStrapMaterial] = useState("");
  const [strapColor, setStrapColor] = useState("");
  const [gender, setGender] = useState("unisex");
  const [weightGrams, setWeightGrams] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [isNew, setIsNew] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Image upload states
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadProductData() {
      try {
        const res = await fetch("/api/admin/products");
        if (res.ok) {
          const json = await res.json();
          setData(json);

          // Find specific product
          const product = json.products?.find((p: any) => p.id === productId);
          if (product) {
            setName(product.name || "");
            setBrandId(product.brand_id || "");
            setCategoryId(product.category_id || "");
            setBasePrice(product.base_price?.toString() || "");
            setDescription(product.description || "");

            // Map watch specs from product
            setMovementType(product.movement_type || "automatic");
            setCaseSizeMm(product.case_size_mm?.toString() || "");
            setCaseMaterial(product.case_material || "");
            setGlassType(product.glass_type || "");
            setWaterResistanceM(product.water_resistance_m?.toString() || "");
            setDialColor(product.dial_color || "");
            setStrapMaterial(product.strap_material || "");
            setStrapColor(product.strap_color || "");
            setGender(product.gender || "unisex");
            setWeightGrams(product.weight_grams?.toString() || "");
            setShortDescription(product.short_description || "");
            setCompareAtPrice(product.compare_at_price?.toString() || "");
            setIsNew(product.is_new !== undefined ? product.is_new : true);
            setIsFeatured(product.is_featured !== undefined ? product.is_featured : false);

            const loadedImages = product.images || [];
            const mappedImages = loadedImages.map((img: any) => {
              let color = "";
              let altText = img.alt_text || "";
              if (altText.startsWith("[Color:")) {
                const match = altText.match(/^\[Color:([^\]]+)\](.*)/);
                if (match) {
                  color = match[1];
                  altText = match[2];
                }
              }
              return {
                url: img.url,
                color: color,
                is_primary: img.is_primary,
                display_order: img.display_order,
                alt_text: altText,
              };
            });
            mappedImages.sort(
              (a: any, b: any) =>
                (a.display_order || 0) - (b.display_order || 0),
            );
            setImages(mappedImages);

            setVariants(product.variants || []);
          } else {
            alert("Product not found");
            router.push("/admin/products");
          }
        }
      } catch (err) {
        console.error("Error fetching details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProductData();
  }, [productId]);

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        strap_material: "",
        strap_color: "",
        dial_color: "",
        inventory_quantity: 5,
      },
    ]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index: number, field: string, value: string) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    if (images.length >= 5) {
      setUploadError("Maximum 5 images allowed");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const json = await res.json();
      if (!res.ok) {
        setUploadError(json.error || "Upload failed");
      } else {
        const newImg = {
          url: json.url,
          color: "",
          is_primary: images.length === 0,
          display_order: images.length,
        };
        setImages([...images, newImg]);
      }
    } catch (err) {
      setUploadError("Upload failed — please try again");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    const filtered = images.filter((_, i) => i !== index);
    const adjusted = filtered.map((img, idx) => ({
      ...img,
      display_order: idx,
      is_primary: img.is_primary
        ? true
        : idx === 0 && !filtered.some((f) => f.is_primary),
    }));
    setImages(adjusted);
  };

  const handleImageColorChange = (index: number, color: string) => {
    const updated = [...images];
    updated[index].color = color;
    setImages(updated);
  };

  const handleSetPrimaryImage = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      is_primary: idx === index,
    }));
    setImages(updated);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !brandId || !basePrice) {
      alert("Please fill in Name, Brand, and Base Price.");
      return;
    }

    if (brandId === "custom" && !customBrandName.trim()) {
      alert("Please enter a brand name for your custom brand.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: productId,
          name,
          brand_id: brandId,
          custom_brand_name: customBrandName,
          category_id: categoryId || null,
          base_price: basePrice,
          description,
          imageUrl:
            images.find((img) => img.is_primary)?.url || images[0]?.url || "",
          images,
          variants,
          movement_type: movementType,
          case_size_mm: caseSizeMm,
          case_material: caseMaterial,
          glass_type: glassType,
          water_resistance_m: waterResistanceM,
          dial_color: dialColor,
          strap_material: strapMaterial,
          strap_color: strapColor,
          gender,
          weight_grams: weightGrams,
          short_description: shortDescription,
          compare_at_price: compareAtPrice,
          is_new: isNew,
          is_featured: isFeatured,
        }),
      });

      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        const err = await res.json();
        alert(`Failed to update product: ${err.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#45f3ff] animate-spin" />
        <p className="text-gray-400">Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="p-2 text-gray-400 hover:text-white bg-[#1f2833] border border-gray-800 rounded-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Edit Product
          </h2>
          <p className="text-gray-400 mt-1">
            Modify fields or manage inventory variants.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="space-y-8 bg-[#1f2833] border border-[#45f3ff]/10 rounded-2xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Core Fields */}
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Watch Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Submariner Date"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                  Brand *
                </label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all text-sm"
                >
                  {data?.brands?.map((b: any) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                  <option value="custom">Custom Brand</option>
                </select>
                {brandId === "custom" && (
                  <input
                    type="text"
                    required
                    placeholder="Enter custom brand name"
                    value={customBrandName}
                    onChange={(e) => setCustomBrandName(e.target.value)}
                    className="w-full px-4 py-2 bg-[#121824] border border-[#45f3ff]/40 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] transition-all text-sm mt-2"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all text-sm"
                >
                  <option value="">None / Unassigned</option>
                  {data?.categories?.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                  Base Price ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="e.g. 12500"
                  className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                  Compare At Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="e.g. 14500"
                  className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
                />
              </div>
            </div>

            {/* Product Images Manager */}
            <div className="col-span-2 border-t border-[#45f3ff]/10 pt-6">
              <div className="flex justify-between items-center mb-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff]">
                  Product Images (Max 5)
                </label>
                <span className="text-xs text-gray-500">
                  {images.length} / 5 Images
                </span>
              </div>

              {images.length < 5 && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all ${
                    dragOver
                      ? "border-[#45f3ff] bg-[#45f3ff]/5"
                      : "border-gray-700 hover:border-[#45f3ff]/50 bg-[#121824]"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  {uploading ? (
                    <>
                      <Loader2 className="w-8 h-8 text-[#45f3ff] animate-spin" />
                      <p className="text-sm text-gray-400">Uploading...</p>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-[#45f3ff]/10 flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-[#45f3ff]" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-white">
                          Drop an image or click to browse
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          JPG, PNG, WebP · Max 5 MB
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {uploadError && (
                <p className="mt-2 text-xs text-rose-400 flex items-center gap-1">
                  <X className="w-3 h-3" /> {uploadError}
                </p>
              )}

              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className="bg-[#121824] border border-gray-800 rounded-xl p-3 flex flex-col gap-3 relative"
                    >
                      <div className="aspect-square w-full rounded-lg overflow-hidden bg-black flex items-center justify-center relative group">
                        <img
                          src={img.url}
                          alt="Preview"
                          className="max-h-full max-w-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-2 right-2 p-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/20 text-rose-400 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Delete image"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                            Associate Color
                          </label>
                          <select
                            value={img.color || ""}
                            onChange={(e) =>
                              handleImageColorChange(idx, e.target.value)
                            }
                            className="w-full px-2 py-1.5 bg-[#1f2833] border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#45f3ff]"
                          >
                            <option value="">All Colors / General</option>
                            {Array.from(
                              new Set(
                                variants.flatMap((v: any) =>
                                  [v.dial_color, v.strap_color].filter(Boolean),
                                ),
                              ),
                            ).map((colorName: any) => (
                              <option key={colorName} value={colorName}>
                                {colorName}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
                            <input
                              type="radio"
                              name="primary_image"
                              checked={!!img.is_primary}
                              onChange={() => handleSetPrimaryImage(idx)}
                              className="text-[#45f3ff] focus:ring-[#45f3ff] bg-gray-900 border-gray-700"
                            />
                            Primary Image
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Descriptions */}
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
              Short Description
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="e.g. A moon phase masterpiece in rose gold"
              className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write watch history, case components, warranty specifics..."
              className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm resize-none"
            />
          </div>
        </div>

        {/* Technical Specifications Section */}
        <div className="border-t border-[#45f3ff]/10 pt-6">
          <h3 className="text-lg font-bold text-white tracking-tight mb-4">
            Technical Specifications
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Movement Type
              </label>
              <select
                value={movementType}
                onChange={(e) => setMovementType(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all text-sm"
              >
                <option value="automatic">Automatic</option>
                <option value="quartz">Quartz</option>
                <option value="manual">Manual</option>
                <option value="smart">Smart</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Case Size (mm)
              </label>
              <input
                type="number"
                step="0.1"
                value={caseSizeMm}
                onChange={(e) => setCaseSizeMm(e.target.value)}
                placeholder="e.g. 41"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Case Material
              </label>
              <input
                type="text"
                value={caseMaterial}
                onChange={(e) => setCaseMaterial(e.target.value)}
                placeholder="e.g. 18k Rose Gold"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Glass Type
              </label>
              <input
                type="text"
                value={glassType}
                onChange={(e) => setGlassType(e.target.value)}
                placeholder="e.g. Sapphire Crystal"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Water Resistance (m)
              </label>
              <input
                type="number"
                value={waterResistanceM}
                onChange={(e) => setWaterResistanceM(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Dial Color
              </label>
              <input
                type="text"
                value={dialColor}
                onChange={(e) => setDialColor(e.target.value)}
                placeholder="e.g. Midnight Blue"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Strap Material
              </label>
              <input
                type="text"
                value={strapMaterial}
                onChange={(e) => setStrapMaterial(e.target.value)}
                placeholder="e.g. Alligator Leather"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Strap Color
              </label>
              <input
                type="text"
                value={strapColor}
                onChange={(e) => setStrapColor(e.target.value)}
                placeholder="e.g. Navy"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all text-sm"
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
                Weight (g)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                placeholder="e.g. 185.5"
                className="w-full px-4 py-2.5 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Variants Header & Section */}
        <div className="border-t border-[#45f3ff]/10 pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-white tracking-tight">
              Product Variants & Stock
            </h3>
            <button
              type="button"
              onClick={addVariant}
              className="px-3 py-1.5 bg-[#45f3ff]/10 hover:bg-[#45f3ff]/20 text-[#45f3ff] border border-[#45f3ff]/30 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Variant
            </button>
          </div>

          <div className="space-y-4">
            {variants.map((v, index) => (
              <div
                key={v.id || index}
                className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-[#121824] p-3 rounded-xl border border-gray-800 relative"
              >
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                    Strap Material
                  </label>
                  <input
                    type="text"
                    value={v.strap_material || ""}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "strap_material",
                        e.target.value,
                      )
                    }
                    placeholder="Steel"
                    className="w-full px-3 py-2 bg-[#1f2833] border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#45f3ff]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                    Strap Color
                  </label>
                  <input
                    type="text"
                    value={v.strap_color || ""}
                    onChange={(e) =>
                      handleVariantChange(index, "strap_color", e.target.value)
                    }
                    placeholder="Silver"
                    className="w-full px-3 py-2 bg-[#1f2833] border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#45f3ff]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                    Dial Color
                  </label>
                  <input
                    type="text"
                    value={v.dial_color || ""}
                    onChange={(e) =>
                      handleVariantChange(index, "dial_color", e.target.value)
                    }
                    placeholder="Black"
                    className="w-full px-3 py-2 bg-[#1f2833] border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#45f3ff]"
                  />
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                      Stock Level
                    </label>
                    <input
                      type="number"
                      value={v.inventory_quantity || 0}
                      onChange={(e) =>
                        handleVariantChange(
                          index,
                          "inventory_quantity",
                          e.target.value,
                        )
                      }
                      placeholder="0"
                      className="w-full px-3 py-2 bg-[#1f2833] border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#45f3ff]"
                    />
                  </div>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="p-2 bg-rose-950/20 text-rose-400 hover:text-rose-300 border border-rose-500/10 rounded-lg hover:bg-rose-900/30 transition-all mb-[1px]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="border-t border-[#45f3ff]/10 pt-6 flex justify-end gap-4">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 bg-[#121824] border border-gray-700 hover:bg-[#121824]/80 text-white font-medium rounded-lg text-sm transition-all"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-[#45f3ff] hover:bg-[#39d0db] disabled:opacity-50 text-black font-semibold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#45f3ff]/20 text-sm"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
