import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { VEHICLES_AND_INDUSTRIES } from "@/lib/business-data";

export function IndustriesServedSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
            Wholesale &amp; Retail Coverage
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
            Vehicles &amp; Industries We Serve
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
            Genuine lubrication solutions for two-wheelers, passenger vehicles, commercial diesel
            fleets, agriculture, and G.I.D.C. Makarpura industrial plants.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
        >
          Browse Full Catalogue <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {VEHICLES_AND_INDUSTRIES.map((sector) => (
          <div
            key={sector.code}
            className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#C8102E] hover:shadow-[0_14px_30px_-10px_rgba(200,16,46,0.16)]"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-white border-b border-[#E5E7EB] p-4">
              <img
                src={sector.imageUrl}
                alt={sector.imageAlt}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute left-4 bottom-3 right-4 flex items-end justify-between gap-2">
                <div className="rounded-xl bg-white/95 border border-[#E5E7EB] px-3 py-2 shadow-sm backdrop-blur">
                  <span className="inline-block rounded bg-[#C8102E] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Sector {sector.code}
                  </span>
                  <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-[#1A1A1A]">
                    {sector.title}
                  </h3>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5 space-y-4">
              <p className="text-xs font-medium text-[#4B5563]">{sector.subtitle}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1A1A1A] flex-1">
                {sector.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C8102E] mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between">
                <Link
                  href={sector.shopQuery}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
                >
                  Explore {sector.title} Oils <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/#bulk-inquiry"
                  className="text-xs font-semibold text-[#4B5563] hover:text-[#C8102E]"
                >
                  Bulk Inquiry →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
