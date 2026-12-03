"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, X, MapPin, Phone, Award } from "lucide-react";
import { KaushalLogo } from "./KaushalLogo";
import { BUSINESS_INFO } from "@/lib/business-data";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#C8102E]/25 bg-white/90 backdrop-blur-[12px] shadow-sm">
      {/* Top Deep Maroon announcement bar */}
      <div className="bg-[#8B0000] px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#D97706] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs">
              <Award className="h-3 w-3" />
              Authorised Dealer
            </span>
            <span className="truncate font-medium text-red-50">
              Kaushal Associates (Est. Mid-1990s) • G.I.D.C. Makarpura, Vadodara
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-red-100">
            <a
              href="tel:+919374008322"
              className="inline-flex items-center gap-1 font-semibold hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-amber-300" />
              {BUSINESS_INFO.phones[0]}
            </a>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-300" />
              Vadodara - 390 010
            </span>
          </div>
        </div>
      </div>

      {/* Main glassmorphic header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 lg:flex-initial">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex shrink-0 lg:hidden items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-2 text-[#1A1A1A] hover:border-[#C8102E] hover:text-[#C8102E] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/" className="min-w-0 shrink">
            <KaushalLogo />
          </Link>
        </div>

        {/* Desktop search bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-md items-center relative"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SERVO, Castrol, Shell, AW-68, grease..."
            className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] py-2 pl-4 pr-11 text-sm text-[#1A1A1A] placeholder:text-[#4B5563]/70 focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="absolute right-1.5 inline-flex h-7 w-8 items-center justify-center rounded-md bg-[#C8102E] text-white hover:bg-[#8B0000] transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Direct Dealer Call & Quote CTA */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="tel:+919374008322"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-xs sm:text-sm font-semibold text-[#1A1A1A] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
          >
            <Phone className="h-4 w-4 text-[#C8102E]" />
            <span>+91 93740 08322</span>
          </a>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#C8102E] px-2.5 py-2 sm:px-4 text-[11px] sm:text-sm font-extrabold text-white shadow-sm shadow-[#C8102E]/25 hover:bg-[#8B0000] transition-colors"
          >
            Get Quote
          </Link>
        </div>
      </div>

      {/* Desktop navigation bar */}
      <nav className="hidden lg:block border-t border-[#E5E7EB] bg-[#F8F9FA]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2.5 text-sm font-semibold transition-colors border-b-2 ${
                    active
                      ? "border-[#C8102E] text-[#C8102E]"
                      : "border-transparent text-[#4B5563] hover:text-[#1A1A1A]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="text-xs text-[#4B5563]">
            Wholesale &amp; Retail Supply &bull;{" "}
            <span className="font-bold text-[#C8102E]">Same-Day Makarpura GIDC Dispatch</span>
          </div>
        </div>
      </nav>

      {/* Mobile menu & search drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lubricants, grades, SKU..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] py-2.5 pl-4 pr-11 text-sm text-[#1A1A1A] placeholder:text-[#4B5563] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#C8102E] text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2.5 text-sm font-semibold text-[#1A1A1A] hover:border-[#C8102E]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="col-span-2 rounded-lg bg-[#C8102E] px-3 py-2.5 text-center text-sm font-bold text-white hover:bg-[#8B0000]"
            >
              Get Quote / Bulk Inquiry
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
