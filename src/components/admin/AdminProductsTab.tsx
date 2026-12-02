"use client";

import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  Check,
  Image as ImageIcon,
  Eye,
  RefreshCw,
} from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

interface BrandRow {
  id: string;
  name: string;
  slug: string;
}

interface ImageEntry {
  url: string;
  alt: string;
}

export function AdminProductsTab({
  products,
  categories,
  brands,
  onReload,
}: {
  products: ProductDTO[];
  categories: CategoryRow[];
  brands: BrandRow[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);

  // Dedicated Image Manager Modal state
  const [imageManagerProduct, setImageManagerProduct] = useState<ProductDTO | null>(null);
  const [managedImages, setManagedImages] = useState<ImageEntry[]>([]);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [newImageAltInput, setNewImageAltInput] = useState("");
  const [previewEntry, setPreviewEntry] = useState<ImageEntry | null>(null);
  const [savingImages, setSavingImages] = useState(false);

  // Create / Edit Product form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [viscosityGrade, setViscosityGrade] = useState("SAE 15W-40");
  const [packSize, setPackSize] = useState("20 Litre Bucket");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [brandId, setBrandId] = useState(brands[0]?.id || "");
  const [formImages, setFormImages] = useState<ImageEntry[]>([]);
  const [specsText, setSpecsText] = useState(
    '{\n  "API Performance": "API CI-4+",\n  "Flash Point": "225°C"\n}'
  );
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const uploadFileToServer = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Upload failed.", "error");
        return null;
      }
      showToast("Product photograph uploaded!", "success");
      return data.url as string;
    } finally {
      setUploading(false);
    }
  };

  const openImageManager = (p: ProductDTO) => {
    setImageManagerProduct(p);
    setManagedImages(
      p.images.map((url, idx) => ({
        url,
        alt: p.imageAlts?.[idx] || p.name,
      }))
    );
    setNewImageUrlInput("");
    setNewImageAltInput("");
  };

  const saveManagedImages = async () => {
    if (!imageManagerProduct) return;
    setSavingImages(true);
    try {
      const res = await fetch(`/api/admin/products/${imageManagerProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: managedImages.map((m) => m.url),
          imageAlts: managedImages.map((m) => m.alt.trim() || imageManagerProduct.name),
        }),
      });
      if (!res.ok) {
        showToast("Failed to save product images.", "error");
      } else {
        showToast("Product images & alt text saved!", "success");
        setImageManagerProduct(null);
        await onReload();
      }
    } finally {
      setSavingImages(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSku("");
    setShortDescription("");
    setDescription("");
    setPrice("");
    setDiscountPrice("");
    setStock("10");
    setViscosityGrade("ISO VG 68");
    setPackSize("20 Litre Pail");
    setCategoryId(categories[0]?.id || "");
    setBrandId(brands[0]?.id || "");
    setFormImages([]);
    setSpecsText('{\n  "Viscosity Grade": "ISO VG 68"\n}');
    setIsBestSeller(false);
    setIsNewArrival(true);
    setIsFeatured(false);
    setIsSample(false);
    setModalOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditing(p);
    setName(p.name);
    setSku(p.sku);
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setPrice(String(p.price));
    setDiscountPrice(p.discountPrice ? String(p.discountPrice) : "");
    setStock(String(p.stock));
    setViscosityGrade(p.viscosityGrade);
    setPackSize(p.packSize);
    setCategoryId(p.categoryId);
    setBrandId(p.brandId);
    setFormImages(
      p.images.map((url, idx) => ({
        url,
        alt: p.imageAlts?.[idx] || p.name,
      }))
    );
    setSpecsText(JSON.stringify(p.specifications, null, 2));
    setIsBestSeller(p.isBestSeller);
    setIsNewArrival(p.isNewArrival);
    setIsFeatured(p.isFeatured);
    setIsSample(p.isSample);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsedSpecs: Record<string, string> = {};
    try {
      parsedSpecs = JSON.parse(specsText);
    } catch {
      showToast("Specifications must be valid JSON.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        sku,
        shortDescription,
        description,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: Number(stock),
        viscosityGrade,
        packSize,
        categoryId,
        brandId,
        images: formImages.map((i) => i.url),
        imageAlts: formImages.map((i) => i.alt.trim() || name),
        specifications: parsedSpecs,
        isBestSeller,
        isNewArrival,
        isFeatured,
        isSample,
      };

      const res = await fetch(
        editing ? `/api/admin/products/${editing.id}` : "/api/admin/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save product.", "error");
      } else {
        showToast(editing ? "Product updated!" : "Product created!", "success");
        setModalOpen(false);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: { stock?: number; price?: number }) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast("Product updated.", "success");
      await onReload();
    } else {
      showToast("Update failed.", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete or archive this product?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message || "Product removed.", "info");
      await onReload();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            Product &amp; Image Management
          </h2>
          <p className="text-xs text-zinc-400">
            Upload actual product photographs, replace or remove images, manage multiple photos,
            edit alt text, and update prices or stock.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-4 py-2.5 text-xs font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#13151B]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-zinc-800 bg-[#0D0E12] text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category / Brand</th>
              <th className="px-4 py-3">Price (₹)</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Images</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-lg overflow-hidden shrink-0 ${
                        !p.images[0]
                          ? "bg-[#09090B]"
                          : p.images[0].startsWith("/images/generic/")
                          ? "bg-[#09090B]"
                          : "bg-white p-1"
                      }`}
                    >
                      {p.images[0] ? (
                        <img
                          src={p.images[0]}
                          alt={p.imageAlts?.[0] || p.name}
                          className={`h-full w-full ${
                            p.images[0].startsWith("/images/generic/")
                              ? "object-cover"
                              : "object-contain"
                          }`}
                        />
                      ) : (
                        <ProductImagePlaceholder compact />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate max-w-[230px]">{p.name}</p>
                      <p className="text-[11px] font-mono text-zinc-400">
                        {p.sku} • {p.packSize}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-300">
                  <div>{p.category.name}</div>
                  <div className="text-zinc-500">{p.brand.name}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-white">
                    {formatINR(p.discountPrice ?? p.price)}
                  </div>
                  {p.discountPrice && (
                    <div className="text-[11px] text-zinc-500 line-through">
                      {formatINR(p.price)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    defaultValue={p.stock}
                    min={0}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== p.stock) {
                        handleQuickPatch(p.id, { stock: val });
                      }
                    }}
                    className="w-16 rounded border border-zinc-700 bg-[#09090B] px-2 py-1 text-xs font-mono text-white"
                  />
                </td>
                <td className="px-4 py-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openImageManager(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-2.5 py-1.5 text-xs font-bold text-[#FF6B1A] hover:border-[#FF6B1A] cursor-pointer"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    {p.images.length > 0 ? `${p.images.length} photo(s)` : "Add photo"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-[#FF6B1A] hover:text-[#FF6B1A] cursor-pointer"
                      aria-label="Edit product"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400 hover:border-red-500 hover:text-red-400 cursor-pointer"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Dedicated Product Image Manager Modal */}
      {imageManagerProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-zinc-700 bg-[#13151B] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-white">Product Image Manager</h3>
                <p className="text-xs text-zinc-400">
                  {imageManagerProduct.name} ({imageManagerProduct.sku})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImageManagerProduct(null)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Existing image slots */}
            {managedImages.length === 0 ? (
              <div className="h-44 rounded-xl border border-zinc-800 overflow-hidden">
                <ProductImagePlaceholder label="No verified photograph added yet" />
              </div>
            ) : (
              <div className="space-y-3">
                {managedImages.map((entry, idx) => (
                  <div
                    key={`${entry.url}-${idx}`}
                    className="flex flex-col sm:flex-row gap-4 rounded-xl border border-zinc-800 bg-[#09090B] p-3.5"
                  >
                    <div className="h-24 w-28 shrink-0 rounded-lg bg-white p-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={entry.url}
                        alt={entry.alt || imageManagerProduct.name}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="flex-1 space-y-2 text-xs">
                      <div>
                        <label className="block text-zinc-400 mb-1">
                          Image Alt Text (SEO &amp; Accessibility)
                        </label>
                        <input
                          type="text"
                          value={entry.alt}
                          onChange={(e) =>
                            setManagedImages((prev) =>
                              prev.map((m, i) =>
                                i === idx ? { ...m, alt: e.target.value } : m
                              )
                            )
                          }
                          placeholder="Describe exact brand, variant & pack size"
                          className="w-full rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-white"
                        />
                      </div>
                      <p className="font-mono text-[11px] text-zinc-500 truncate">{entry.url}</p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setPreviewEntry(entry)}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-zinc-200 hover:border-[#FF6B1A] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </button>

                        <label className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[#FF6B1A] hover:border-[#FF6B1A] cursor-pointer">
                          <RefreshCw className="h-3.5 w-3.5" />
                          {uploading ? "Uploading..." : "Replace Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadFileToServer(file);
                              if (url) {
                                setManagedImages((prev) =>
                                  prev.map((m, i) => (i === idx ? { ...m, url } : m))
                                );
                              }
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() =>
                            setManagedImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-2.5 py-1 text-red-300 hover:bg-red-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add new image via upload or verified URL */}
            <div className="rounded-xl border border-zinc-800 bg-[#0D0E12] p-4 space-y-3 text-xs">
              <p className="font-bold text-white">Add Another Product Photograph</p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 rounded-lg bg-[#FF6B1A] px-4 py-2 font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload Real Photo File"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadFileToServer(file);
                      if (url) {
                        setManagedImages((prev) => [
                          ...prev,
                          { url, alt: newImageAltInput || imageManagerProduct.name },
                        ]);
                        setNewImageAltInput("");
                      }
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-800">
                <input
                  type="text"
                  value={newImageUrlInput}
                  onChange={(e) => setNewImageUrlInput(e.target.value)}
                  placeholder="Or paste verified official image URL"
                  className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={newImageAltInput}
                  onChange={(e) => setNewImageAltInput(e.target.value)}
                  placeholder="Image alt text (brand + variant)"
                  className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newImageUrlInput.trim()) return;
                    setManagedImages((prev) => [
                      ...prev,
                      {
                        url: newImageUrlInput.trim(),
                        alt: newImageAltInput.trim() || imageManagerProduct.name,
                      },
                    ]);
                    setNewImageUrlInput("");
                    setNewImageAltInput("");
                  }}
                  className="rounded-lg border border-[#FF6B1A] px-3 py-2 font-bold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black cursor-pointer"
                >
                  + Add URL
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-zinc-800 pt-3">
              <button
                type="button"
                onClick={() => setImageManagerProduct(null)}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingImages}
                onClick={saveManagedImages}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-5 py-2 text-xs font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                {savingImages ? "Saving..." : "Save Images"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Preview Lightbox */}
      {previewEntry && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-6"
          onClick={() => setPreviewEntry(null)}
        >
          <div
            className="max-w-2xl w-full rounded-2xl border border-zinc-700 bg-white p-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-zinc-900">
              <p className="text-sm font-bold">{previewEntry.alt}</p>
              <button
                type="button"
                onClick={() => setPreviewEntry(null)}
                className="rounded-lg p-1 hover:bg-zinc-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={previewEntry.url}
              alt={previewEntry.alt}
              className="mx-auto max-h-[65vh] w-auto object-contain"
            />
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-zinc-700 bg-[#13151B] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-extrabold text-white">
                {editing ? "Edit Product" : "Add New Lubricant Product"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Product Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">SKU *</label>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Brand *</label>
                  <select
                    value={brandId}
                    onChange={(e) => setBrandId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Discounted Price (₹, optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Viscosity Grade *</label>
                  <input
                    required
                    value={viscosityGrade}
                    onChange={(e) => setViscosityGrade(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-400 mb-1">Pack Size *</label>
                  <input
                    required
                    value={packSize}
                    onChange={(e) => setPackSize(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Multi-image upload right inside modal */}
              <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    Product Photographs ({formImages.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-3 py-1.5 text-xs font-extrabold text-black cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadFileToServer(file);
                        if (url) {
                          setFormImages((prev) => [...prev, { url, alt: name || "Lubricant product" }]);
                        }
                      }}
                    />
                  </label>
                </div>
                {formImages.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No images attached — storefront will display &ldquo;Product image coming soon&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {formImages.map((img, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="h-10 w-10 rounded bg-white object-contain p-1 shrink-0"
                        />
                        <input
                          type="text"
                          value={img.alt}
                          onChange={(e) =>
                            setFormImages((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, alt: e.target.value } : m))
                            )
                          }
                          placeholder="Image alt text"
                          className="flex-1 rounded border border-zinc-800 bg-[#13151B] px-2.5 py-1.5 text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormImages((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="p-1.5 text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Short Description *</label>
                <input
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Full Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Technical Specifications (JSON)
                </label>
                <textarea
                  rows={4}
                  value={specsText}
                  onChange={(e) => setSpecsText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 font-mono text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-zinc-200">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="accent-[#FF6B1A]"
                  />
                  Popular / Featured Row
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="accent-[#FF6B1A]"
                  />
                  Recent / Specialty Row
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#FF6B1A]"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSample}
                    onChange={(e) => setIsSample(e.target.checked)}
                    className="accent-[#FF6B1A]"
                  />
                  Mark as Sample Item
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-5 py-2 text-xs font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
