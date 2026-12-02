import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  ShieldCheck,
  Factory,
  Flame,
  Sparkles,
  CheckCircle2,
  Award,
  Layers,
} from "lucide-react";
import { getProducts } from "@/lib/catalog";
import {
  BRAND_PORTFOLIO,
  BUSINESS_INFO,
  EXPANDED_PRODUCT_CATEGORIES,
} from "@/lib/business-data";
import { ScrollOilHeroExperience } from "@/components/ScrollOilHeroExperience";
import { ProductCard } from "@/components/ProductCard";
import { BrandLogoBadge } from "@/components/BrandLogoBadge";
import { IndustriesServedSection } from "@/components/IndustriesServedSection";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

async function HomeContent() {
  await connection();
  const [bestSellers, newArrivals] = await Promise.all([
    getProducts({ bestSeller: true, limit: 4 }),
    getProducts({ newArrival: true, limit: 4 }),
  ]);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Scroll-Synchronized 3D Oil Pouring, Fluid Flow & Engine Lubrication Experience */}
      <ScrollOilHeroExperience featuredProducts={bestSellers} />

      {/* 2. Featured Brands Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-zinc-800/90 bg-[#13151B] p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
                Genuine Brand Portfolio
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-white">
                Leading Automotive &amp; Industrial Lubricant Brands
              </h2>
            </div>
            <Link
              href="/brands"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
            >
              View Brand Details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {BRAND_PORTFOLIO.map((brand) => (
              <Link
                key={brand.slug}
                href={`/shop?brand=${brand.slug}`}
                className="transition-transform hover:-translate-y-0.5"
              >
                <BrandLogoBadge
                  name={brand.name}
                  shortCode={brand.shortCode}
                  accentColor={brand.accentColor}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Vehicles and Industries We Serve (A, B, C, D) */}
      <IndustriesServedSection />

      {/* 4. Product Category Overview (5 Expanded Categories) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
              <Layers className="h-3.5 w-3.5" /> Core Lubrication Portfolio
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
              Product Category Overview
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
          >
            Explore All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXPANDED_PRODUCT_CATEGORIES.map((cat) => (
            <div
              key={cat.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#13151B] transition-all hover:border-[#FF6B1A]/60"
            >
              <Link
                href={`/categories/${cat.slug}`}
                className={`aspect-[16/9] overflow-hidden ${
                  !cat.imageUrl
                    ? "bg-[#09090B]"
                    : cat.imageUrl.startsWith("/images/generic/")
                    ? "bg-[#09090B]"
                    : "bg-white p-3"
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

              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-lg font-extrabold text-white group-hover:text-[#FF6B1A] transition-colors"
                  >
                    {cat.name}
                  </Link>
                  <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{cat.description}</p>
                </div>

                <ul className="space-y-1.5 text-xs text-zinc-200 flex-1">
                  {cat.subProducts.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A] mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-800/80">
                  {cat.brands.slice(0, 5).map((b) => (
                    <span
                      key={b}
                      className="rounded border border-zinc-800 bg-[#09090B] px-2 py-0.5 text-[10px] font-semibold text-zinc-300"
                    >
                      {b}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B1A] hover:underline"
                >
                  Browse {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. About Kaushal Lubricants / Kaushal Associates Highlight */}
      <section className="border-y border-zinc-800/80 bg-[#0D0E12] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
              About Kaushal Lubricants / Kaushal Associates
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Serving Vadodara Since the Mid-1990s
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {BUSINESS_INFO.aboutParagraphs[0]}
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {BUSINESS_INFO.aboutParagraphs[1]} {BUSINESS_INFO.aboutParagraphs[3]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-zinc-800 bg-[#13151B] p-3.5">
                <ShieldCheck className="h-5 w-5 text-[#FF6B1A] mb-1.5" />
                <p className="text-xs font-bold text-white">Genuine Products</p>
                <p className="text-[11px] text-zinc-400">Leading global &amp; Indian brands</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-[#13151B] p-3.5">
                <Factory className="h-5 w-5 text-[#FF6B1A] mb-1.5" />
                <p className="text-xs font-bold text-white">Makarpura GIDC</p>
                <p className="text-[11px] text-zinc-400">Abhishek Complex, Vadsar Rd</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-[#13151B] p-3.5">
                <Award className="h-5 w-5 text-[#FF6B1A] mb-1.5" />
                <p className="text-xs font-bold text-white">Wholesale &amp; Retail</p>
                <p className="text-[11px] text-zinc-400">Guidance for exact fluid match</p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#FF6B1A] hover:underline"
              >
                Read Full Company Profile <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF6B1A]">
              Authentic Brand Showcase
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-[4/3] rounded-xl bg-white p-3 border border-zinc-800">
                <img
                  src="/images/official/castrol-crb-banner.jpg"
                  alt="Castrol CRB Turbomax heavy-duty diesel engine oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-white p-3 border border-zinc-800">
                <img
                  src="/images/official/veedol-synthglide.jpg"
                  alt="Veedol Synthglide synthetic passenger car engine oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-white p-3 border border-zinc-800">
                <img
                  src="/images/official/hp-racer-10w30.png"
                  alt="HP Racer 10W-30 4-stroke motorcycle oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-white p-3 border border-zinc-800">
                <img
                  src="/images/official/hp-milcy-power.png"
                  alt="HP Milcy Power 210L steel oil drum"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Sample Storefront Catalogue Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
        <div className="rounded-2xl border border-amber-500/30 bg-[#14120E] px-5 py-3.5 text-xs sm:text-sm text-amber-200/90 flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="text-amber-400">Sample E-Commerce Catalogue:</strong> Product
            prices and stock quantities below are demonstration placeholders until the business
            owner updates verified pricing and live stock in{" "}
            <Link href="/admin" className="underline text-[#FF6B1A] font-semibold">
              Admin
            </Link>{" "}
            or confirms via{" "}
            <Link href="/contact" className="underline text-[#FF6B1A] font-semibold">
              Contact Us
            </Link>
            .
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
                <Flame className="h-3.5 w-3.5" /> Featured Sample Listings
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                Popular Lubricant Lines
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
            >
              Explore Products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
                <Sparkles className="h-3.5 w-3.5" /> Industrial &amp; Specialty Fluids
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                Recently Added Sample Entries
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
            >
              Request Verified Quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 space-y-12">
      <div className="h-96 rounded-3xl bg-zinc-900 animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
