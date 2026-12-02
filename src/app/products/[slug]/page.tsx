import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "Product Not Found" };
  return {
    title: data.product.name,
    description: data.product.shortDescription,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) notFound();

  return (
    <ProductDetailClient
      product={data.product}
      initialReviews={data.reviews}
      related={data.related}
    />
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-96 rounded-2xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

