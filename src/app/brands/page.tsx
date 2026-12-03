import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getBrands } from "@/lib/catalog";
import { BRAND_PORTFOLIO, SEO_KEYWORDS } from "@/lib/business-data";
import { BrandLogoBadge } from "@/components/BrandLogoBadge";

export const metadata: Metadata = {
  title: "Authorised Brand Portfolio — SERVO, Castrol, HP, Shell, MAK, Veedol",
  description:
    "Genuine automotive and industrial lubricants stocked by Kaushal Associates (Kaushal Lubricants), G.I.D.C. Makarpura, Vadodara from SERVO (IndianOil), Castrol, HP Lubricants, Shell, MAK Lubricants, Veedol, Mobil, Gulf, and SKF.",
  keywords: SEO_KEYWORDS,
};

export default function BrandsPage() {
  const dbBrands = getBrands();
  const countMap = new Map(dbBrands.map((b) => [b.slug, b._count.products]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-10">
      <div className="border-b border-[#E5E7EB] pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
          Kaushal Associates • Authorised Multi-Brand Dealer
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
          Our Lubricant Brand Portfolio
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#4B5563]">
          Supplying genuine lubrication products from leading domestic and global brands in
          G.I.D.C. Makarpura, Vadodara since the mid-1990s.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {BRAND_PORTFOLIO.map((brand) => {
          const itemCount = countMap.get(brand.slug) ?? 0;
          return (
            <div
              key={brand.slug}
              className="group rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 flex flex-col justify-between space-y-5 hover:border-[#C8102E] hover:bg-white transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <BrandLogoBadge
                    name={brand.name}
                    shortCode={brand.shortCode}
                    accentColor={brand.accentColor}
                  />
                  {itemCount > 0 && (
                    <span className="rounded-md bg-white border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] shrink-0">
                      {itemCount} lines
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#4B5563] leading-relaxed">{brand.description}</p>

                <ul className="space-y-1.5 text-xs text-[#1A1A1A]">
                  {brand.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C8102E]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                <Link
                  href={`/shop?brand=${brand.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:underline"
                >
                  Browse {brand.name} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-[#4B5563] hover:text-[#C8102E]"
                >
                  Enquire →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
