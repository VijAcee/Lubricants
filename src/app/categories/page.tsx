import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { EXPANDED_PRODUCT_CATEGORIES, SEO_KEYWORDS } from "@/lib/business-data";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

export const metadata: Metadata = {
  title: "Product Categories — Engine Oils, Greases, Gear, Hydraulic & Coolants",
  description:
    "Browse automotive and industrial lubricant categories at Kaushal Associates, G.I.D.C. Makarpura, Vadodara: Engine Oils, Greases, Gear & Transmission Oils, Hydraulic Fluids, Metalworking Fluids, and Coolants.",
  keywords: SEO_KEYWORDS,
};

export default function CategoriesPage() {
  const categories = getCategories();
  const countMap = new Map(categories.map((c) => [c.slug, c._count.products]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-12">
      <div className="border-b border-[#E5E7EB] pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
          Kaushal Associates • G.I.D.C. Makarpura, Vadodara
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
          Lubricant Product Categories
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#4B5563]">
          Wholesale and retail supply across five core automotive and industrial lubrication
          categories. Contact Kaushal H Patel (+91 93740 08322) for pack sizes and current rates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {EXPANDED_PRODUCT_CATEGORIES.map((cat) => (
          <div
            key={cat.slug}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] transition-all hover:border-[#C8102E] hover:bg-white"
          >
            <Link
              href={`/categories/${cat.slug}`}
              className="aspect-[16/9] overflow-hidden bg-white p-4 border-b border-[#E5E7EB]"
            >
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.imageAlt}
                  loading="lazy"
                  className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                    cat.imageUrl.startsWith("/images/generic/")
                      ? "object-cover rounded-lg"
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
                  className="text-xl font-extrabold text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors"
                >
                  {cat.name}
                </Link>
                <span className="rounded-md bg-white border border-[#E5E7EB] px-2.5 py-1 text-xs font-semibold text-[#4B5563] shrink-0">
                  {countMap.get(cat.slug) ?? 0} lines
                </span>
              </div>

              <p className="text-sm text-[#4B5563]">{cat.description}</p>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563] mb-2">
                  Product Lines Included
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1A1A1A]">
                  {cat.subProducts.map((sub) => (
                    <li key={sub} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C8102E] mt-0.5" />
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E5E7EB]">
                {cat.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#4B5563]"
                  >
                    {brand}
                  </span>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:underline"
                >
                  Explore {cat.name} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-[#4B5563] hover:text-[#C8102E]"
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
