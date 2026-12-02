import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getCategories, getProducts, resolveCategorySlug } from "@/lib/catalog";
import { EXPANDED_PRODUCT_CATEGORIES } from "@/lib/business-data";
import { ProductCard } from "@/components/ProductCard";

async function CategoryDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const resolvedSlug = resolveCategorySlug(slug) ?? slug;

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ category: resolvedSlug }),
  ]);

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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-[#FF6B1A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Categories
        </Link>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{title}</h1>
        <p className="max-w-3xl text-sm text-zinc-400">{desc}</p>

        {overview && (
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              {overview.subProducts.map((sub) => (
                <span
                  key={sub}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs text-zinc-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  {sub}
                </span>
              ))}
            </div>
            <p className="text-xs text-zinc-400">
              Available Brands: <strong className="text-white">{overview.brands.join(", ")}</strong>
            </p>
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-10 text-center text-zinc-400">
          No sample listings in this category yet. Contact Kaushal Lubricants for product enquiry.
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

export default function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <CategoryDetailContent params={params} />
    </Suspense>
  );
}
