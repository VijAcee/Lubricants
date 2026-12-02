import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getBrands, getCategories, getProducts, resolveCategorySlug } from "@/lib/catalog";
import { SEO_KEYWORDS } from "@/lib/business-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop All Lubricants — Wholesale & Retail Catalogue",
  description:
    "Browse automotive and industrial engine oils, greases, gear oils, hydraulic fluids, and coolants from Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, and SKF at Kaushal Lubricants, Makarpura GIDC, Vadodara.",
  keywords: SEO_KEYWORDS,
};

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; search?: string; sort?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const [products, categories, brands] = await Promise.all([
    getProducts({}),
    getCategories(),
    getBrands(),
  ]);

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      brands={brands}
      initialFilters={{
        category: resolveCategorySlug(params.category),
        brand: params.brand,
        search: params.search,
        sort: params.sort,
      }}
    />
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; search?: string; sort?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-96 rounded-2xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}

