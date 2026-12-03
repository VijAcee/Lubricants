"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

export function ProductCard({ product }: { product: ProductDTO }) {
  const effectivePrice = product.discountPrice ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discountPrice);
  const primaryImg = product.images[0];
  const primaryAlt = product.imageAlts?.[0] || product.name;
  const isGenericStudio = primaryImg?.startsWith("/images/generic/");

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C8102E] hover:shadow-[0_14px_30px_-10px_rgba(200,16,46,0.18)]">
      {/* Image area */}
      <Link
        href={`/products/${product.slug}`}
        className={`relative aspect-[4/3] overflow-hidden border-b border-[#E5E7EB] ${
          !primaryImg ? "bg-[#F8F9FA]" : isGenericStudio ? "bg-[#F8F9FA]" : "bg-white p-3"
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
            <span className="rounded-md bg-[#C8102E] px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
              {discountPct}% OFF
            </span>
          )}
          {product.isBestSeller && (
            <span className="rounded-md bg-[#D97706] px-2 py-0.5 text-[10px] font-extrabold uppercase text-white shadow">
              Featured
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 bg-[#F8F9FA]/50">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-[#C8102E] truncate">{product.brand.name}</span>
          <span className="font-mono text-[#4B5563] shrink-0">{product.viscosityGrade}</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-sm sm:text-base font-bold text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-[#4B5563] line-clamp-2">{product.shortDescription}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#4B5563]">
          <span className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 font-semibold text-[#1A1A1A]">
            {product.packSize}
          </span>
          <span className="rounded px-2 py-0.5 font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Ready Stock
          </span>
        </div>

        {/* Indicative Price & Enquiry CTA */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-[#E5E7EB]">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-[#1A1A1A]">
                {formatINR(effectivePrice)}
              </span>
              {product.discountPrice && (
                <span className="text-xs text-[#4B5563] line-through">
                  {formatINR(product.price)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#4B5563] font-mono">SKU: {product.sku}</span>
          </div>

          <Link
            href={`/contact?product=${encodeURIComponent(product.slug)}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#C8102E] px-3 py-2 text-xs font-bold text-white hover:bg-[#8B0000] transition-colors"
          >
            Enquire <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
