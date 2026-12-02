"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Heart,
  Zap,
  MessageCircle,
  Star,
  CheckCircle2,
  Minus,
  Plus,
  Package,
  AlertTriangle,
} from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string | Date;
  user: { id: string; name: string };
}

export function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: ProductDTO;
  initialReviews: ReviewItem[];
  related: ProductDTO[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlistIds, user, settings, showToast } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const effectivePrice = product.discountPrice ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discountPrice);

  const rawWa =
    settings?.whatsappNumber?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    "";
  const waDigits = rawWa.replace(/[^0-9]/g, "");

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product.id, quantity);
    setAdding(false);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return;
    router.push(`/checkout?buyNow=${encodeURIComponent(product.id)}&qty=${quantity}`);
  };

  const handleWhatsAppEnquiry = () => {
    if (waDigits.length < 10) {
      showToast(
        "WhatsApp number not verified yet. Redirecting to Contact Enquiry form.",
        "info"
      );
      router.push(`/contact?product=${encodeURIComponent(product.slug)}`);
      return;
    }
    const text = `Hello Kaushal Lubricants, I would like an enquiry/quote for ${product.name} (SKU: ${product.sku}, Pack: ${product.packSize}), Qty: ${quantity}.`;
    window.open(
      `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Please sign in to submit a review.", "error");
      router.push("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post review.", "error");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setReviewTitle("");
        setReviewComment("");
        showToast("Thank you! Your review has been published.", "success");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-[#FF6B1A]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#FF6B1A]">Shop</Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-[#FF6B1A]">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-zinc-200 font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          {(() => {
            const activeSrc = product.images[selectedImage] || product.images[0];
            const isGeneric = activeSrc?.startsWith("/images/generic/");
            return (
              <div
                className={`relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-800 ${
                  !activeSrc ? "bg-[#13151B]" : isGeneric ? "bg-[#09090B]" : "bg-white p-6"
                }`}
              >
                {activeSrc ? (
                  <img
                    src={activeSrc}
                    alt={product.imageAlts?.[selectedImage] || product.name}
                    className={`h-full w-full ${isGeneric ? "object-cover" : "object-contain"}`}
                  />
                ) : (
                  <ProductImagePlaceholder label={`${product.brand.name} — ${product.name}`} />
                )}
                {discountPct > 0 && (
                  <span className="absolute left-4 top-4 rounded-lg bg-[#FF6B1A] px-3 py-1 text-xs font-extrabold text-black shadow">
                    SAVE {discountPct}%
                  </span>
                )}
                {product.isSample && (
                  <span className="absolute right-4 top-4 rounded-lg border border-zinc-700 bg-black/85 px-3 py-1 text-xs font-semibold text-zinc-200">
                    Sample Demo Item
                  </span>
                )}
              </div>
            );
          })()}

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1.5 cursor-pointer transition-all ${selectedImage === idx
                      ? "border-[#FF6B1A]"
                      : "border-zinc-800 opacity-75 hover:opacity-100"
                    }`}
                >
                  <img
                    src={img}
                    alt={product.imageAlts?.[idx] || `${product.name} view ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Link
                href={`/shop?brand=${product.brand.slug}`}
                className="font-bold uppercase tracking-wider text-[#FF6B1A] hover:underline"
              >
                {product.brand.name}
              </Link>
              <span className="text-zinc-600">•</span>
              <span className="font-mono text-zinc-400">SKU: {product.sku}</span>
              {reviews.length > 0 && (
                <>
                  <span className="text-zinc-600">•</span>
                  <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {product.avgRating} ({reviews.length} review{reviews.length === 1 ? "" : "s"})
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Sample data disclaimer */}
          {product.isSample && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
              <span>
                <strong>Sample Product Entry:</strong> Price, stock, and specifications shown are
                demo placeholders until the Kaushal Lubricants shop owner replaces them with live
                catalogue data.
              </span>
            </div>
          )}

          {/* Price block */}
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-3">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-white">
                {formatINR(effectivePrice)}
              </span>
              {product.discountPrice && (
                <>
                  <span className="text-lg text-zinc-500 line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                    You save {formatINR(product.price - product.discountPrice)}
                  </span>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-2.5">
                <span className="text-zinc-500 block">Viscosity / Grade</span>
                <span className="font-bold text-white font-mono">{product.viscosityGrade}</span>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-2.5">
                <span className="text-zinc-500 block">Pack Size</span>
                <span className="font-bold text-white">{product.packSize}</span>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-2.5 col-span-2 sm:col-span-1">
                <span className="text-zinc-500 block">Availability</span>
                <span
                  className={`font-bold ${product.stock > 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                >
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
                </span>
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-zinc-700 bg-[#13151B]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Math.min(product.stock || 1, Number(e.target.value) || 1)))
                  }
                  className="w-14 bg-transparent text-center text-sm font-bold text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-3 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0 || adding}
                onClick={handleAddToCart}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] px-6 py-3.5 text-sm font-extrabold text-black hover:bg-[#FF7F38] disabled:bg-zinc-800 disabled:text-zinc-500 transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                {adding ? "Adding..." : "Add to Cart"}
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF6B1A] bg-[#FF6B1A]/15 px-6 py-3.5 text-sm font-extrabold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${isWishlisted
                    ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-[#FF6B1A]"
                    : "border-zinc-800 bg-[#13151B] text-zinc-200 hover:border-zinc-600"
                  }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                {isWishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppEnquiry}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Product Enquiry on WhatsApp
              </button>
            </div>
          </div>

          {/* Technical Specifications Table */}
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] overflow-hidden">
            <div className="flex items-center gap-2 border-b border-zinc-800 bg-[#0D0E12] px-5 py-3.5">
              <Package className="h-4 w-4 text-[#FF6B1A]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Technical Specifications
              </h2>
            </div>
            <div className="divide-y divide-zinc-800/70">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div
                  key={key}
                  className="grid grid-cols-2 gap-4 px-5 py-3 text-sm"
                >
                  <span className="text-zinc-400">{key}</span>
                  <span className="font-medium text-white font-mono text-right sm:text-left">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="border-t border-zinc-800/80 pt-12 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-white">Customer Reviews</h2>
          <p className="text-sm text-zinc-400">
            Verified industrial and automotive buyers can share feedback on performance, packaging,
            and delivery.
          </p>

          <form
            onSubmit={handleReviewSubmit}
            className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-white">Write a Product Review</h3>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Satisfactory</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Poor</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white placeholder:text-zinc-500"
            />
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this lubricant grade..."
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-sm text-white placeholder:text-zinc-500"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full rounded-lg bg-[#FF6B1A] py-2.5 text-sm font-bold text-black hover:bg-[#FF7F38] disabled:opacity-50 cursor-pointer"
            >
              {submittingReview ? "Submitting..." : user ? "Submit Review" : "Sign In to Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-8 text-center text-sm text-zinc-400">
              No reviews yet for this product. Be the first buyer to leave a review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{rev.user.name}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm font-bold text-zinc-100">{rev.title}</p>
                <p className="text-sm text-zinc-400">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-zinc-800/80 pt-12">
          <h2 className="text-2xl font-extrabold text-white mb-6">Related Lubricants</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

