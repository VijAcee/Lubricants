"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface BrandOption {
  id: string;
  name: string;
  slug: string;
}

interface ShopCatalogClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryOption[];
  brands: BrandOption[];
  initialFilters: {
    category?: string;
    brand?: string;
    search?: string;
    sort?: string;
  };
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  brands,
  initialFilters,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialFilters.search ?? "");
  const [category, setCategory] = useState(initialFilters.category ?? "");
  const [brand, setBrand] = useState(initialFilters.brand ?? "");
  const [viscosity, setViscosity] = useState("");
  const [packSize, setPackSize] = useState("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(initialFilters.sort ?? "newest");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const viscosityOptions = useMemo(
    () => Array.from(new Set(initialProducts.map((p) => p.viscosityGrade))).sort(),
    [initialProducts]
  );
  const packOptions = useMemo(
    () => Array.from(new Set(initialProducts.map((p) => p.packSize))).sort(),
    [initialProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : null;

    const list = initialProducts.filter((p) => {
      if (category && p.category.slug !== category) return false;
      if (brand && p.brand.slug !== brand) return false;
      if (viscosity && p.viscosityGrade !== viscosity) return false;
      if (packSize && p.packSize !== packSize) return false;
      if (inStockOnly && p.stock <= 0) return false;
      const effPrice = p.discountPrice ?? p.price;
      if (maxP !== null && !Number.isNaN(maxP) && effPrice > maxP) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.viscosityGrade} ${p.packSize} ${p.brand.name} ${p.category.name} ${JSON.stringify(p.specifications)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sort === "price_desc") {
      list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    } else if (sort === "name_asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "best_selling") {
      list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
    }

    return list;
  }, [initialProducts, search, category, brand, viscosity, packSize, maxPrice, inStockOnly, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setViscosity("");
    setPackSize("");
    setMaxPrice("");
    setInStockOnly(false);
    setSort("newest");
    router.replace("/shop");
  };

  const filterPanel = (
    <div className="space-y-6 rounded-2xl border border-zinc-800 bg-[#13151B] p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-white">
          Filter Catalogue
        </h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-[#FF6B1A] hover:underline cursor-pointer"
        >
          Reset All
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Viscosity Grade */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Viscosity / Spec Grade
        </label>
        <select
          value={viscosity}
          onChange={(e) => setViscosity(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
        >
          <option value="">All Grades</option>
          {viscosityOptions.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Pack Size */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Pack Size
        </label>
        <select
          value={packSize}
          onChange={(e) => setPackSize(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
        >
          <option value="">All Pack Sizes</option>
          {packOptions.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Max Price (₹)
        </label>
        <input
          type="number"
          min={0}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="e.g. 10000"
          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
        />
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-700 accent-[#FF6B1A]"
        />
        In Stock Only
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
            Sample Catalogue
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Shop All Lubricants</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Showing {filteredProducts.length} of {initialProducts.length} sample products. Filter by
            category, brand, viscosity, pack size, or price.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search grade, SKU, name..."
              className="w-full rounded-lg border border-zinc-800 bg-[#13151B] py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
          >
            <option value="newest">Sort: Featured / Latest</option>
            <option value="best_selling">Sort: Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex lg:hidden items-center gap-2 rounded-lg border border-zinc-700 bg-[#13151B] px-3.5 py-2 text-sm font-semibold text-white"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#FF6B1A]" />
            Filters
          </button>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="mt-6 lg:hidden">
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="inline-flex items-center gap-1 text-xs text-zinc-400"
            >
              <X className="h-4 w-4" /> Close Filters
            </button>
          </div>
          {filterPanel}
        </div>
      )}

      {/* Main layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="hidden lg:block">{filterPanel}</aside>

        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-12 text-center space-y-3">
              <p className="text-lg font-bold text-white">No lubricants match those filters</p>
              <p className="text-sm text-zinc-400">
                Try clearing a viscosity grade, pack size, or price filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-[#FF6B1A] px-5 py-2.5 text-sm font-bold text-black hover:bg-[#FF7F38] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

