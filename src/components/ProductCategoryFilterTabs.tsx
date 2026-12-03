"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";

interface FilterCategoryTab {
  id: string;
  label: string;
  headline: string;
  description: string;
  grades: string[];
  applications: string[];
  brands: string[];
  imageUrl: string;
  imageAlt: string;
  shopHref: string;
}

const FILTER_TABS: FilterCategoryTab[] = [
  {
    id: "automotive-oils",
    label: "Automotive Oils",
    headline: "Multigrade, Synthetic & Heavy-Duty Diesel Engine Oils",
    description:
      "Formulated for two-wheelers, passenger cars, CNG fleets, SUVs, commercial trucks, and agricultural tractors requiring high thermal stability and deposit control.",
    grades: ["0W-20 / 5W-30 Synthetic", "10W-30 / 10W-40 4T", "15W-40 CI-4+ Diesel", "20W-40 / 20W-50"],
    applications: [
      "Passenger Cars & Commercial Cabs",
      "BS-VI Heavy Trucks & Bus Fleets",
      "4-Stroke Motorcycles & Scooters",
      "Tractors & Agricultural Harvesters",
    ],
    brands: ["SERVO", "Castrol", "HP Lubricants", "Shell", "MAK Lubricants", "Veedol"],
    imageUrl: "/images/generic/engine-oil-container.jpg",
    imageAlt: "Industrial automotive engine oil containers and clean amber oil",
    shopHref: "/shop?category=engine-oils",
  },
  {
    id: "industrial-greases",
    label: "Industrial Greases",
    headline: "Lithium Complex, AP3 & High-Load Bearing Greases",
    description:
      "Extreme-pressure automotive wheel bearing and heavy plant chassis greases built for high ambient temperatures, water washout resistance, and shock loads.",
    grades: ["NLGI 2 / NLGI 3", "AP3 Multipurpose", "EP-2 Lithium Complex", "High-Temp Bearing"],
    applications: [
      "Electric Motors & Rolling Bearings",
      "Heavy Commercial Hubs & Chassis",
      "Crushers, Conveyors & Kilns",
      "Construction & Earthmoving Pivots",
    ],
    brands: ["Castrol Spheerol", "SKF", "SERVO", "HP Lithon", "Shell Gadus", "Veedol"],
    imageUrl: "/images/generic/grease-bucket-bearing.jpg",
    imageAlt: "Industrial bearing grease bucket alongside precision roller bearing",
    shopHref: "/shop?category=automotive-industrial-greases",
  },
  {
    id: "hydraulic-gear-oils",
    label: "Hydraulic & Gear Oils",
    headline: "Anti-Wear ISO Hydraulic Oils & EP Industrial Gear Lubricants",
    description:
      "Supplied in 20L buckets and 210L barrels for CNC hydraulic power packs, injection molding machines, industrial gearboxes, and commercial differentials.",
    grades: ["ISO VG 32 / 46 / 68 HLP", "EP 90 / 140 Automotive", "ISO VG 220 / 320 Gear", "80W-90 GL-5"],
    applications: [
      "CNC Presses & Molding Hydraulics",
      "Enclosed Worm & Helical Gearboxes",
      "Heavy Transport Differentials",
      "High-Pressure Vane & Piston Pumps",
    ],
    brands: ["HP Enklo / Parthan", "SERVO System", "Shell Tellus / Omala", "Castrol", "MAK"],
    imageUrl: "/images/generic/hydraulic-drum-pail.jpg",
    imageAlt: "210L industrial hydraulic oil steel drum and 20L fluid pail",
    shopHref: "/shop?category=hydraulic-industrial-fluids",
  },
  {
    id: "metal-working-fluids",
    label: "Metal Working Fluids",
    headline: "Soluble Cutting Oils, Neat Machining & Rust Preventives",
    description:
      "Stable milky emulsion and neat cutting fluids engineered for Makarpura GIDC machine shops, VMC/CNC turning centers, grinding lines, and metal fabrication.",
    grades: ["Water-Soluble Emulsion", "Semi-Synthetic Coolant", "Neat Broaching Oil", "Rust Preventive"],
    applications: [
      "CNC Turning & VMC Milling Centers",
      "Ferrous & Non-Ferrous Grinding",
      "Deep-Hole Drilling & Threading",
      "In-Process Corrosion Protection",
    ],
    brands: ["MAK Sherol", "Castrol Cooledge", "SERVO Cut", "HP Koolkut", "Veedol"],
    imageUrl: "/images/generic/industrial-drum-gauge.jpg",
    imageAlt: "Industrial metalworking coolant and precision pressure manifold",
    shopHref: "/shop?category=coolants-specialty-products",
  },
];

export function ProductCategoryFilterTabs() {
  const [activeId, setActiveId] = useState<string>(FILTER_TABS[0].id);
  const current = FILTER_TABS.find((t) => t.id === activeId) ?? FILTER_TABS[0];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
              <Layers className="h-3.5 w-3.5" /> Technical Supply Categories
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Product Categories &amp; Industrial Applications
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
          >
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Interactive Filter Tabs with Crimson Red active pill */}
        <div
          role="tablist"
          aria-label="Lubricant Product Categories"
          className="flex flex-wrap gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-2.5"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#C8102E] text-white shadow-md shadow-[#C8102E]/25"
                    : "bg-white text-[#4B5563] border border-[#E5E7EB] hover:border-[#C8102E]/60 hover:text-[#C8102E]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Split Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-3xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 sm:p-8 shadow-sm">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-block rounded-full bg-[#C8102E]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
                {current.label}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A]">
                {current.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                {current.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
                  Standard Viscosity &amp; Grades
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {current.grades.map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-[#E5E7EB] bg-[#F8F9FA] px-2.5 py-1 text-xs font-mono font-semibold text-[#1A1A1A]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
                  Key Equipment Served
                </p>
                <ul className="space-y-1.5 text-xs text-[#1A1A1A]">
                  {current.applications.map((app) => (
                    <li key={app} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C8102E] mt-0.5" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E7EB]">
              <div className="flex flex-wrap gap-1.5">
                {current.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#1A1A1A]"
                  >
                    {brand}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/#bulk-inquiry"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8102E] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#8B0000] transition-colors"
                >
                  Request a Quote <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={current.shopHref}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8102E] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
                >
                  Shop Lineup
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
              <img
                src={current.imageUrl}
                alt={current.imageAlt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
