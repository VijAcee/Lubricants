import React, { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getBrands } from "@/lib/catalog";
import { BRAND_PORTFOLIO, SEO_KEYWORDS } from "@/lib/business-data";
import { BrandLogoBadge } from "@/components/BrandLogoBadge";

export const metadata: Metadata = {
  title: "Brand Portfolio — Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, SKF",
  description:
    "Genuine automotive and industrial lubricants stocked by Kaushal Lubricants (Kaushal Associates), Makarpura GIDC, Vadodara from Castrol, Shell, Mobil, Servo (IndianOil), HP Lubricants, MAK, Gulf, Veedol, and SKF.",
  keywords: SEO_KEYWORDS,
};

async function BrandsContent() {
  await connection();
  const dbBrands = await getBrands();
  const countMap = new Map(dbBrands.map((b) => [b.slug, b._count.products]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-10">
      <div className="border-b border-zinc-800 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Kaushal Lubricants • Kaushal Associates
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">
          Our Lubricant Brand Portfolio
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-400">
          Supplying genuine lubrication products from leading domestic and global brands in
          Makarpura GIDC, Vadodara since the mid-1990s.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {BRAND_PORTFOLIO.map((brand) => {
          const sampleCount = countMap.get(brand.slug) ?? 0;
          return (
            <div
              key={brand.slug}
              className="group rounded-2xl border border-zinc-800 bg-[#13151B] p-6 flex flex-col justify-between space-y-5 hover:border-[#FF6B1A]/60 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <BrandLogoBadge
                    name={brand.name}
                    shortCode={brand.shortCode}
                    accentColor={brand.accentColor}
                  />
                  {sampleCount > 0 && (
                    <span className="rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-400 shrink-0">
                      {sampleCount} sample
                    </span>
                  )}
                </div>

                <p className="text-sm text-zinc-400 leading-relaxed">{brand.description}</p>

                <ul className="space-y-1.5 text-xs text-zinc-200">
                  {brand.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
                <Link
                  href={`/shop?brand=${brand.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
                >
                  Browse {brand.name} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-zinc-400 hover:text-white"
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

export default function BrandsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <BrandsContent />
    </Suspense>
  );
}
