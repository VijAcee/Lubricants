"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { resolveCategorySlug, type ProductDTO } from "@/lib/catalog";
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
}

function ShopCatalogInner({
  initialProducts,
  categories,
  brands,
  initialCategory,
  initialBrand,
  initialSearch,
  initialSort,
}: ShopCatalogClientProps & {
  initialCategory: string;
  initialBrand: string;
  initialSearch: string;
  initialSort: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [viscosity, setViscosity] = useState("");
  const [packSize, setPackSize] = useState("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const viscosityOptions = useMemo(
    () => Array.from(new Set(initialProducts.map((p) => p.viscosityGrade))).sort(),
    [initialProducts],
  );
  const packOptions = useMemo(
    () => Array.from(new Set(initialProducts.map((p) => p.packSize))).sort(),
    [initialProducts],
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
        const hay =
          `${p.name} ${p.sku} ${p.shortDescription} ${p.viscosityGrade} ${p.packSize} ${p.brand.name} ${p.category.name} ${JSON.stringify(p.specifications)}`.toLowerCase();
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
    <div className="space-y-6 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A]">
          Filter Catalogue
        </h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
        >
          Reset All
        </button>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
          Viscosity / Spec Grade
        </label>
        <select
          value={viscosity}
          onChange={(e) => setViscosity(e.target.value)}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none"
        >
          <option value="">All Grades</option>
          {viscosityOptions.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
          Pack Size
        </label>
        <select
          value={packSize}
          onChange={(e) => setPackSize(e.target.value)}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none"
        >
          <option value="">All Pack Sizes</option>
          {packOptions.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
          Max Indicative Price (₹)
        </label>
        <input
          type="number"
          min={0}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="e.g. 10000"
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-zinc-500 focus:border-[#C8102E] focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#1A1A1A] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 rounded border-[#E5E7EB] accent-[#C8102E]"
        />
        Ready Stock Only
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
            Public Corporate Product Catalogue
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#1A1A1A]">All Lubricants &amp; Fluids</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Showing {filteredProducts.length} of {initialProducts.length} product lines. Filter by
            category, brand, viscosity grade, pack size, or price.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4B5563]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search grade, SKU, name..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] py-2 pl-9 pr-3 text-sm text-[#1A1A1A] placeholder:text-[#4B5563] focus:border-[#C8102E] focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="flex-1 min-w-0 sm:flex-initial rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none"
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
            className="inline-flex lg:hidden items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm font-medium text-[#1A1A1A]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#C8102E]" />
            Filters
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="hidden lg:block">{filterPanel}</aside>

        {mobileFiltersOpen && (
          <div className="lg:hidden">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8102E]"
              >
                <X className="h-4 w-4" /> Close Filters
              </button>
            </div>
            {filterPanel}
          </div>
        )}

        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-12 text-center space-y-4">
              <p className="text-lg font-bold text-[#1A1A1A]">No matching lubricants found</p>
              <p className="text-sm text-[#4B5563]">
                Try clearing one or more filters or contact Kaushal Associates for custom industrial
                grades.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-[#C8102E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8B0000] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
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

export function ShopCatalogClient({
  initialProducts,
  categories,
  brands,
}: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = resolveCategorySlug(searchParams.get("category")) ?? "";
  const initialBrand = searchParams.get("brand") ?? "";
  const initialSearch = searchParams.get("search") ?? "";
  const initialSort = searchParams.get("sort") ?? "newest";

  return (
    <ShopCatalogInner
      key={searchParams.toString()}
      initialProducts={initialProducts}
      categories={categories}
      brands={brands}
      initialCategory={initialCategory}
      initialBrand={initialBrand}
      initialSearch={initialSearch}
      initialSort={initialSort}
    />
  );
}
