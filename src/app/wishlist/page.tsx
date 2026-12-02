"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { ProductDTO } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Saved Industrial Grades
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-white">My Wishlist</h1>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      ) : savedProducts.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-12 text-center space-y-4">
          <Heart className="mx-auto h-12 w-12 text-zinc-600" />
          <h2 className="text-xl font-bold text-white">Your wishlist is empty</h2>
          <p className="text-sm text-zinc-400">
            Click the heart icon on any lubricant product to bookmark it for quick reordering.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-6 py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38]"
          >
            Browse Lubricants <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

