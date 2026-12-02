import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { VEHICLES_AND_INDUSTRIES } from "@/lib/business-data";

export function IndustriesServedSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
            Wholesale & Retail Coverage
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
            Vehicles and Industries We Serve
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
            Tailored lubrication solutions for individual vehicle owners, automobile workshops,
            transport fleets, agricultural users, and Makarpura GIDC industrial machinery.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
        >
          Browse Catalogue <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {VEHICLES_AND_INDUSTRIES.map((sector) => (
          <div
            key={sector.code}
            className="group overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#13151B] flex flex-col transition-all hover:border-[#FF6B1A]/60"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-white p-4">
              <img
                src={sector.imageUrl}
                alt={sector.imageAlt}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#13151B] via-[#13151B]/80 to-transparent" />
              <div className="absolute left-4 bottom-3 right-4 flex items-end justify-between gap-2">
                <div>
                  <span className="inline-block rounded bg-[#FF6B1A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-black">
                    Sector {sector.code}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-white drop-shadow">
                    {sector.title}
                  </h3>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5 space-y-4">
              <p className="text-xs text-zinc-400">{sector.subtitle}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-200 flex-1">
                {sector.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A] mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                <Link
                  href={sector.shopQuery}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B1A] hover:underline"
                >
                  Explore {sector.title} Oils <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Enquire →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

