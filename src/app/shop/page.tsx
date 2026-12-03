import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getBrands, getCategories, getProducts } from "@/lib/catalog";
import { SEO_KEYWORDS } from "@/lib/business-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "All Lubricants — Corporate Product Catalogue",
  description:
    "Browse automotive and industrial engine oils, greases, gear oils, hydraulic fluids, metalworking fluids, and coolants from SERVO, Castrol, HP Lubricants, Shell, MAK, Veedol, Mobil, Gulf, and SKF at Kaushal Associates, Makarpura GIDC, Vadodara.",
  keywords: SEO_KEYWORDS,
};

export default function ShopPage() {
  const products = getProducts({});
  const categories = getCategories();
  const brands = getBrands();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-96 rounded-2xl bg-[#F8F9FA] animate-pulse" />
        </div>
      }
    >
      <ShopCatalogClient initialProducts={products} categories={categories} brands={brands} />
    </Suspense>
  );
}
