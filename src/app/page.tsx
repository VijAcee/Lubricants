import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Factory,
  Flame,
  ShieldCheck,
  Sparkles,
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
import { ProductCategoryFilterTabs } from "@/components/ProductCategoryFilterTabs";
import { IndustriesServedSection } from "@/components/IndustriesServedSection";
import { BulkInquirySection } from "@/components/BulkInquirySection";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

export default function HomePage() {
  const bestSellers = getProducts({ bestSeller: true, limit: 4 });
  const newArrivals = getProducts({ newArrival: true, limit: 4 });

  return (
    <div className="space-y-12 sm:space-y-20 pb-14 sm:pb-20 bg-white text-[#1A1A1A]">
      {/* 1. Scroll-Synchronized 3D Oil Pouring, Fluid Flow & Engine Lubrication Experience */}
      <ScrollOilHeroExperience featuredProducts={bestSellers} />

      {/* 2. Authorised Brand Showcase (Compact Left-to-Right Rotating Strip of All 9 Brands) */}
      <section id="authorised-brands" className="mx-auto max-w-7xl px-4 sm:px-6 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
              Official Multi-Brand Portfolio
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Authorised Brand Showcase
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
              Direct wholesale &amp; retail availability across India&apos;s top automotive and
              industrial lubricant manufacturers.
            </p>
          </div>
          <Link
            href="/brands"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
          >
            View All 9 Brands <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative overflow-hidden py-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent"
          />

          <div className="flex w-max animate-marquee-ltr hover:[animation-play-state:paused]">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex shrink-0 items-center gap-4 pr-4"
              >
                {BRAND_PORTFOLIO.map((brand) => (
                  <Link
                    key={`${dupIndex}-${brand.slug}`}
                    href={`/shop?brand=${brand.slug}`}
                    tabIndex={dupIndex === 1 ? -1 : undefined}
                    aria-label={dupIndex === 0 ? `Explore ${brand.name} lubricants` : undefined}
                    className="group flex h-16 w-[136px] shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 transition-all duration-200 hover:border-[#C8102E] hover:shadow-md hover:shadow-[#C8102E]/15"
                  >
                    <BrandLogoBadge
                      name={brand.name}
                      shortCode={brand.shortCode}
                      accentColor={brand.accentColor}
                      size="sm"
                      variant="logo-only"
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Filter Tabs */}
      <ProductCategoryFilterTabs />

      {/* 4. Vehicles and Industries We Serve */}
      <IndustriesServedSection />

      {/* 5. Expanded Category Portfolio */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
              Complete Stock Lines
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Product Category Overview
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
          >
            Explore All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXPANDED_PRODUCT_CATEGORIES.map((cat) => (
            <div
              key={cat.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] transition-all hover:-translate-y-1 hover:border-[#C8102E] hover:bg-white hover:shadow-lg"
            >
              <Link
                href={`/categories/${cat.slug}`}
                className="aspect-[16/9] overflow-hidden border-b border-[#E5E7EB] bg-white p-3"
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

              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-lg font-extrabold text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors"
                  >
                    {cat.name}
                  </Link>
                  <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">{cat.description}</p>
                </div>

                <ul className="space-y-1.5 text-xs text-[#1A1A1A] flex-1">
                  {cat.subProducts.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C8102E] mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline pt-2 border-t border-[#E5E7EB]"
                >
                  Browse {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. About Kaushal Associates Highlight */}
      <section className="border-y border-[#E5E7EB] bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
              About Kaushal Associates / Kaushal Lubricants
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Serving G.I.D.C. Makarpura, Vadodara Since the Mid-1990s
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {BUSINESS_INFO.aboutParagraphs[0]}
            </p>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {BUSINESS_INFO.aboutParagraphs[1]} {BUSINESS_INFO.aboutParagraphs[3]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                <ShieldCheck className="h-5 w-5 text-[#C8102E] mb-1.5" />
                <p className="text-xs font-bold text-[#1A1A1A]">Genuine Products</p>
                <p className="text-[11px] text-[#4B5563]">Sealed OEM &amp; IndianOil packs</p>
              </div>
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                <Factory className="h-5 w-5 text-[#C8102E] mb-1.5" />
                <p className="text-xs font-bold text-[#1A1A1A]">Makarpura GIDC</p>
                <p className="text-[11px] text-[#4B5563]">Abhishek Complex, Vadsar Rd</p>
              </div>
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                <Award className="h-5 w-5 text-[#D97706] mb-1.5" />
                <p className="text-xs font-bold text-[#1A1A1A]">Wholesale &amp; Retail</p>
                <p className="text-[11px] text-[#4B5563]">Prompt industrial dispatch</p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
              >
                Read Full Company Profile <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 space-y-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
              Authentic Brand Showcase
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-[4/3] rounded-xl bg-[#F8F9FA] p-3 border border-[#E5E7EB]">
                <img
                  src="/images/official/castrol-crb-banner.jpg"
                  alt="Castrol CRB Turbomax heavy-duty diesel engine oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-[#F8F9FA] p-3 border border-[#E5E7EB]">
                <img
                  src="/images/official/veedol-synthglide.jpg"
                  alt="Veedol Synthglide synthetic passenger car engine oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-[#F8F9FA] p-3 border border-[#E5E7EB]">
                <img
                  src="/images/official/hp-racer-10w30.png"
                  alt="HP Racer 10W-30 4-stroke motorcycle oil"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl bg-[#F8F9FA] p-3 border border-[#E5E7EB]">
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

      {/* 7. Storefront Catalogue Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
        <div className="rounded-2xl border border-[#D97706]/30 bg-amber-50/70 px-5 py-3.5 text-xs sm:text-sm text-[#4B5563] flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="text-[#D97706]">Public Product Reference:</strong> Rates shown below
            are indicative estimates. Contact{" "}
            <strong className="text-[#1A1A1A]">{BUSINESS_INFO.contactPerson}</strong> (+91 93740
            08322) or submit a{" "}
            <Link href="/#bulk-inquiry" className="underline text-[#C8102E] font-bold">
              Request a Quote
            </Link>{" "}
            for verified retail &amp; bulk barrel pricing.
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
                <Flame className="h-3.5 w-3.5" /> Featured Stock Lines
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
                Popular Lubricant Products
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
            >
              Explore Full Catalogue <ArrowRight className="h-4 w-4" />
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
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
                <Sparkles className="h-3.5 w-3.5" /> Industrial &amp; Specialty Fluids
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
                Hydraulic, Gear &amp; Coolant Range
              </h2>
            </div>
            <Link
              href="/#bulk-inquiry"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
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

      {/* 8. Contact & Location Section + Quick B2B Bulk Inquiry Form */}
      <BulkInquirySection />
    </div>
  );
}
