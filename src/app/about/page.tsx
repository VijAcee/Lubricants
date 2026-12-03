import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Factory, ShieldCheck, Truck, MapPin, ArrowRight } from "lucide-react";
import { BUSINESS_INFO, BRAND_PORTFOLIO, SEO_KEYWORDS } from "@/lib/business-data";
import { BrandLogoBadge } from "@/components/BrandLogoBadge";
import { IndustriesServedSection } from "@/components/IndustriesServedSection";

export const metadata: Metadata = {
  title: "About Us — Kaushal Lubricants / Kaushal Associates",
  description:
    "Established in the mid-1990s in Makarpura GIDC, Vadodara, Kaushal Lubricants (Kaushal Associates) is a wholesale and retail supplier of genuine automotive and industrial lubricants.",
  keywords: SEO_KEYWORDS,
};

export default function AboutPage() {
  return (
    <div className="space-y-16 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8102E]/40 bg-[#C8102E]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#C8102E]">
            <MapPin className="h-3.5 w-3.5" />
            Makarpura GIDC, Vadodara • Est. Mid-1990s
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#1A1A1A] leading-tight">
            Kaushal Lubricants &amp; Kaushal Associates
          </h1>
          <div className="space-y-3.5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
            {BUSINESS_INFO.aboutParagraphs.map((para, idx) => (
              <p key={idx} className={idx > 0 ? "text-[#4B5563]" : "text-[#1A1A1A] font-medium"}>
                {para}
              </p>
            ))}
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-4 text-xs text-[#4B5563] space-y-1">
            <p className="font-bold text-[#C8102E] uppercase tracking-wider">Store Address</p>
            <p>{BUSINESS_INFO.address}</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#8B0000]"
            >
              Explore Products <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/brands"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-6 py-3 text-sm font-bold text-[#1A1A1A] hover:border-[#C8102E]"
            >
              Our Brands
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white/95 px-6 py-3 text-sm font-semibold text-[#1A1A1A] hover:border-[#C8102E]"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
            Authentic Product Portfolio Preview
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                src: "/images/official/castrol-gtx.jpg",
                alt: "Castrol GTX passenger car engine oil",
              },
              {
                src: "/images/official/shell-advance-ax7.jpg",
                alt: "Shell Advance AX7 4T motorcycle engine oil",
              },
              {
                src: "/images/official/hp-milcy-turbo-5l.jpg",
                alt: "HP Milcy Turbo 15W-40 diesel engine oil",
              },
              {
                src: "/images/official/skf-lgmt2.png",
                alt: "SKF LGMT 2 bearing grease",
              },
            ].map((item) => (
              <div
                key={item.src}
                className="aspect-[4/3] rounded-2xl border border-[#E5E7EB] bg-white p-3 overflow-hidden"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-[#4B5563]">
            Serving individual vehicle owners, workshops, transport operators, agriculture, and
            Makarpura GIDC plants since the mid-1990s.
          </p>
        </div>
      </div>

      {/* Pillars */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 space-y-3">
          <Factory className="h-7 w-7 text-[#C8102E]" />
          <h2 className="text-lg font-bold text-[#1A1A1A]">Mid-1990s Makarpura Roots</h2>
          <p className="text-sm text-[#4B5563]">
            Decades of local presence at Abhishek Complex, GIDC Vadsar Road in Makarpura GIDC,
            Vadodara, built on long-term customer relationships.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 space-y-3">
          <ShieldCheck className="h-7 w-7 text-[#C8102E]" />
          <h2 className="text-lg font-bold text-[#1A1A1A]">Genuine Brand Portfolio</h2>
          <p className="text-sm text-[#4B5563]">
            Supplying authentic engine oils, gear oils, hydraulic oils, greases, and coolants from
            Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, and SKF.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 space-y-3">
          <Truck className="h-7 w-7 text-[#C8102E]" />
          <h2 className="text-lg font-bold text-[#1A1A1A]">Wholesale &amp; Retail Supply</h2>
          <p className="text-sm text-[#4B5563]">
            Serving individual vehicle owners, automobile workshops, commercial fleets, agricultural
            equipment operators, and industrial factories.
          </p>
        </div>
      </div>

      {/* Vehicles & Industries */}
      <IndustriesServedSection />

      {/* Brand Strip */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:p-8 space-y-5">
          <h2 className="text-xl font-extrabold text-[#1A1A1A]">Trusted Brands We Supply</h2>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {BRAND_PORTFOLIO.map((brand) => (
              <Link key={brand.slug} href={`/shop?brand=${brand.slug}`}>
                <BrandLogoBadge
                  name={brand.name}
                  shortCode={brand.shortCode}
                  accentColor={brand.accentColor}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
