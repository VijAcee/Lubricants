"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, Check } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const effectivePrice = product.discountPrice ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discountPrice);
  const primaryImg = product.images[0];
  const primaryAlt = product.imageAlts?.[0] || product.name;
  const isGenericStudio = primaryImg?.startsWith("/images/generic/");

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0 || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, 1);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#13151B] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6B1A]/60 hover:shadow-2xl hover:shadow-[#FF6B1A]/10">
      {/* Image area */}
      <Link
        href={`/products/${product.slug}`}
        className={`relative aspect-[4/3] overflow-hidden ${
          !primaryImg ? "bg-[#09090B]" : isGenericStudio ? "bg-[#09090B]" : "bg-white p-3"
        }`}
      >
        {primaryImg ? (
          <img
            src={primaryImg}
            alt={primaryAlt}
            loading="lazy"
            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
              isGenericStudio ? "object-cover" : "object-contain"
            }`}
          />
        ) : (
          <ProductImagePlaceholder label={product.brand.name} />
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-md bg-[#FF6B1A] px-2 py-0.5 text-[11px] font-extrabold text-black shadow">
              {discountPct}% OFF
            </span>
          )}
          {product.isSample && (
            <span className="rounded-md border border-zinc-700 bg-black/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur">
              Sample
            </span>
          )}
          {product.isBestSeller && (
            <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-black shadow">
              Featured
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
            isWishlisted
              ? "border-[#FF6B1A] bg-[#FF6B1A] text-black"
              : "border-zinc-700 bg-black/75 text-zinc-200 hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
          <span className="font-semibold text-[#FF6B1A] truncate">{product.brand.name}</span>
          <span className="font-mono text-zinc-500 shrink-0">{product.viscosityGrade}</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-sm sm:text-base font-bold text-white group-hover:text-[#FF6B1A] transition-colors"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{product.shortDescription}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
          <span className="rounded border border-zinc-800 bg-[#09090B] px-2 py-0.5 font-medium text-zinc-300">
            {product.packSize}
          </span>
          <span
            className={`rounded px-2 py-0.5 font-medium ${
              product.stock > 0
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
          </span>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-400 ml-auto">
              <Star className="h-3 w-3 fill-current" />
              {product.avgRating}
            </span>
          )}
        </div>

        {/* Price & CTA */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-zinc-800/70">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-white">
                {formatINR(effectivePrice)}
              </span>
              {product.discountPrice && (
                <span className="text-xs text-zinc-500 line-through">
                  {formatINR(product.price)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">SKU: {product.sku}</span>
          </div>

          <button
            type="button"
            disabled={product.stock <= 0 || adding}
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-3.5 py-2 text-xs font-bold text-black hover:bg-[#FF7F38] disabled:bg-zinc-800 disabled:text-zinc-500 transition-colors cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                {adding ? "..." : "Add"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
