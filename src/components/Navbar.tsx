"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  MapPin,
  PackageSearch,
} from "lucide-react";
import { KaushalLogo } from "./KaushalLogo";
import { useStore } from "./StoreProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/track-order", label: "Track Order" },
];

export function Navbar() {
  const { user, cartCount, wishlistIds, settings } = useStore();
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
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#09090B]/95 backdrop-blur-md">
      {/* Top announcement bar */}
      <div className="bg-gradient-to-r from-[#14161D] via-[#1C1814] to-[#14161D] border-b border-zinc-800/80 px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#FF6B1A]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF6B1A]">
              Est. Mid-1990s
            </span>
            <span className="truncate">
              {settings?.announcementText ||
                "Kaushal Lubricants (Kaushal Associates) • Makarpura GIDC, Vadodara"}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#FF6B1A]" />
              Makarpura GIDC, Vadodara
            </span>
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1 hover:text-[#FF6B1A] transition-colors"
            >
              <PackageSearch className="h-3.5 w-3.5" />
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/80 p-2 text-zinc-200 hover:border-[#FF6B1A]/50 hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/" className="shrink-0">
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
            placeholder="Search engine oil, AW-68, grease, SKU..."
            className="w-full rounded-lg border border-zinc-800 bg-[#13151B] py-2 pl-4 pr-11 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF6B1A] focus:outline-none focus:ring-1 focus:ring-[#FF6B1A]"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="absolute right-1.5 inline-flex h-7 w-8 items-center justify-center rounded-md bg-[#FF6B1A] text-black hover:bg-[#FF7F38] transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Action icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#FF6B1A]/50 bg-[#FF6B1A]/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/account" : "/login"}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-xs sm:text-sm font-medium text-zinc-200 hover:border-[#FF6B1A]/60 hover:text-white transition-colors"
          >
            <User className="h-4 w-4 text-[#FF6B1A]" />
            <span className="hidden sm:inline">
              {user ? user.name.split(" ")[0] : "Login"}
            </span>
          </Link>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-[#13151B] p-2 text-zinc-200 hover:border-[#FF6B1A]/60 hover:text-white transition-colors"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6B1A] px-1 text-[10px] font-bold text-black">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm font-semibold text-zinc-100 hover:border-[#FF6B1A]/60 transition-colors"
          >
            <ShoppingCart className="h-5 w-5 text-[#FF6B1A]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6B1A] px-1.5 text-xs font-extrabold text-black">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Desktop navigation bar */}
      <nav className="hidden lg:block border-t border-zinc-800/60 bg-[#0D0E12]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                    active
                      ? "border-[#FF6B1A] text-[#FF6B1A]"
                      : "border-transparent text-zinc-300 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="text-xs text-zinc-400">
            Free shipping on orders above{" "}
            <span className="font-semibold text-[#FF6B1A]">
              ₹{(settings?.freeShippingThreshold ?? 10000).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </nav>

      {/* Mobile menu & search drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-800 bg-[#0D0E12] px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lubricants, grades, SKU..."
              className="w-full rounded-lg border border-zinc-800 bg-[#13151B] py-2.5 pl-4 pr-11 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF6B1A] focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#FF6B1A] text-black"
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
                className="rounded-lg border border-zinc-800/80 bg-[#13151B] px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-[#FF6B1A]/60"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-lg border border-[#FF6B1A]/40 bg-[#FF6B1A]/15 px-3 py-2.5 text-sm font-bold text-[#FF6B1A]"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

