"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, CheckCircle2, Package, ArrowRight, Phone } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import { BUSINESS_INFO } from "@/lib/business-data";
import { ProductCard } from "./ProductCard";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductDTO;
  related: ProductDTO[];
}) {
  const [selectedImage, setSelectedImage] = useState(0);

  const effectivePrice = product.discountPrice ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discountPrice);

  const cleanWaDigits = BUSINESS_INFO.phones[0].replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    `Hello Kaushal Associates, I would like a bulk/retail quote for ${product.name} (SKU: ${product.sku}, Pack: ${product.packSize}).`,
  )}`;

  const activeSrc = product.images[selectedImage] || product.images[0];
  const isGeneric = activeSrc?.startsWith("/images/generic/");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
        <Link href="/" className="hover:text-[#C8102E]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#C8102E]">
          Products
        </Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-[#C8102E]">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-[#1A1A1A] font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div
            className={`relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E5E7EB] ${
              !activeSrc ? "bg-[#F8F9FA]" : isGeneric ? "bg-white" : "bg-white p-6"
            }`}
          >
            {activeSrc ? (
              <img
                src={activeSrc}
                alt={product.imageAlts?.[selectedImage] || product.name}
                className={`h-full w-full ${isGeneric ? "object-cover" : "object-contain"}`}
              />
            ) : (
              <ProductImagePlaceholder label={product.name} />
            )}

            {discountPct > 0 && (
              <span className="absolute left-4 top-4 rounded-lg bg-[#C8102E] px-3 py-1 text-xs font-extrabold text-white shadow">
                Save {discountPct}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((src, idx) => (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square overflow-hidden rounded-xl border p-2 bg-white cursor-pointer ${
                    selectedImage === idx
                      ? "border-[#C8102E] ring-2 ring-[#C8102E]/30"
                      : "border-[#E5E7EB]"
                  }`}
                >
                  <img src={src} alt={product.name} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Direct Corporate Enquiry */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/shop?brand=${product.brand.slug}`}
                className="rounded-md bg-[#C8102E]/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C8102E]"
              >
                {product.brand.name}
              </Link>
              <span className="font-mono text-xs text-[#4B5563]">SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{product.shortDescription}</p>
          </div>

          {/* Indicative Rate & Availability */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5 space-y-3">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#1A1A1A]">
                {formatINR(effectivePrice)}
              </span>
              {product.discountPrice && (
                <span className="text-base text-[#4B5563] line-through">
                  {formatINR(product.price)}
                </span>
              )}
              <span className="text-xs font-semibold text-emerald-700">
                Indicative Dealer Price &bull; Contact for Bulk Barrel Quote
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4 text-[#C8102E]" />
                Pack Size: <strong className="text-[#1A1A1A]">{product.packSize}</strong>
              </span>
              <span>
                Grade: <strong className="text-[#1A1A1A]">{product.viscosityGrade}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Ready Stock at Makarpura GIDC
              </span>
            </div>
          </div>

          {/* Direct Public Enquiry Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href={`/contact?product=${encodeURIComponent(product.slug)}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#8B0000] transition-colors"
            >
              Request Bulk / Retail Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#C8102E] bg-white px-5 py-3.5 text-sm font-extrabold text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Quote
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-4 py-3 text-xs text-[#4B5563]">
            <span>
              Speak directly with <strong className="text-[#1A1A1A]">{BUSINESS_INFO.contactPerson}</strong>
            </span>
            <a
              href="tel:+919374008322"
              className="inline-flex items-center gap-1.5 font-bold text-[#C8102E] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" /> +91 93740 08322 / +91 98253 72103
            </a>
          </div>

          {/* Technical Description & Specifications */}
          <div className="space-y-4 pt-2">
            <h2 className="text-lg font-extrabold text-[#1A1A1A]">Description &amp; Technical Specs</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">{product.description}</p>
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-[#E5E7EB]">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key} className="bg-white">
                      <td className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#4B5563] w-2/5 bg-[#F8F9FA]">
                        {key}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-[#1A1A1A]">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#E5E7EB]">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A]">Related Lubricants</h2>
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
