import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getCategories, getProducts, resolveCategorySlug } from "@/lib/catalog";
import { EXPANDED_PRODUCT_CATEGORIES } from "@/lib/business-data";
import { ProductCard } from "@/components/ProductCard";

export function generateStaticParams() {
  return EXPANDED_PRODUCT_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolvedSlug = resolveCategorySlug(slug) ?? slug;

  const categories = getCategories();
  const products = getProducts({ category: resolvedSlug });

  const category = categories.find((c) => c.slug === resolvedSlug);
  const overview = EXPANDED_PRODUCT_CATEGORIES.find((c) => c.slug === resolvedSlug);
  if (!category && !overview) notFound();

  const title = overview?.name ?? category!.name;
  const desc = overview?.description ?? category!.description;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8">
      <div className="space-y-4">
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#C8102E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Categories
        </Link>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">{title}</h1>
        <p className="max-w-3xl text-sm text-[#4B5563]">{desc}</p>

        {overview && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              {overview.subProducts.map((sub) => (
                <span
                  key={sub}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#1A1A1A]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#C8102E]" />
                  {sub}
                </span>
              ))}
            </div>
            <p className="text-xs text-[#4B5563]">
              Available Brands: <strong className="text-[#1A1A1A]">{overview.brands.join(", ")}</strong>
            </p>
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-10 text-center text-[#4B5563]">
          Contact Kaushal Associates (+91 93740 08322) for product details in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
