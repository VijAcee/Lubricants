import React, { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { EXPANDED_PRODUCT_CATEGORIES, SEO_KEYWORDS } from "@/lib/business-data";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

export const metadata: Metadata = {
  title: "Product Categories — Engine Oils, Greases, Gear, Hydraulic & Coolants",
  description:
    "Browse automotive and industrial lubricant categories at Kaushal Lubricants (Kaushal Associates), Makarpura GIDC, Vadodara: Engine Oils, Greases, Gear & Transmission Oils, Hydraulic Fluids, and Coolants.",
  keywords: SEO_KEYWORDS,
};

async function CategoriesContent() {
  await connection();
  const dbCategories = await getCategories();
  const countMap = new Map(dbCategories.map((c) => [c.slug, c._count.products]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-12">
      <div className="border-b border-zinc-800 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Kaushal Lubricants • Makarpura GIDC, Vadodara
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">
          Lubricant Product Categories
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-400">
          Wholesale and retail supply across five core automotive and industrial lubrication
          categories. Contact us for verified pack sizes, current rates, and stock availability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {EXPANDED_PRODUCT_CATEGORIES.map((cat) => (
          <div
            key={cat.slug}
            className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#13151B] transition-all hover:border-[#FF6B1A]/60"
          >
            <Link
              href={`/categories/${cat.slug}`}
              className={`aspect-[16/9] overflow-hidden ${
                !cat.imageUrl
                  ? "bg-[#09090B]"
                  : cat.imageUrl.startsWith("/images/generic/")
                  ? "bg-[#09090B]"
                  : "bg-white p-4"
              }`}
            >
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.imageAlt}
                  loading="lazy"
                  className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                    cat.imageUrl.startsWith("/images/generic/")
                      ? "object-cover"
                      : "object-contain"
                  }`}
                />
              ) : (
                <ProductImagePlaceholder label={cat.name} />
              )}
            </Link>

            <div className="flex flex-1 flex-col p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={`/categories/${cat.slug}`}
                  className="text-xl font-extrabold text-white group-hover:text-[#FF6B1A] transition-colors"
                >
                  {cat.name}
                </Link>
                <span className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-400 shrink-0">
                  {countMap.get(cat.slug) ?? 0} sample
                </span>
              </div>

              <p className="text-sm text-zinc-400">{cat.description}</p>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                  Product Lines Included
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-200">
                  {cat.subProducts.map((sub) => (
                    <li key={sub} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A] mt-0.5" />
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-800/80">
                {cat.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded border border-zinc-800 bg-[#09090B] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                  >
                    {brand}
                  </span>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
                >
                  Explore {cat.name} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Enquire for Pricing →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-80 rounded-2xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
