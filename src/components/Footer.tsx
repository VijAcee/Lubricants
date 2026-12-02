"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ArrowRight, ShieldCheck } from "lucide-react";
import { KaushalLogo } from "./KaushalLogo";
import { useStore } from "./StoreProvider";

export function Footer() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to subscribe.", "error");
      } else {
        showToast("Subscribed to Kaushal Lubricants alerts!", "success");
        setEmail("");
      }
    } catch {
      showToast("Network error while subscribing.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-zinc-800/90 bg-[#07080A] text-zinc-300">
      {/* Newsletter banner */}
      <div className="border-b border-zinc-800/80 bg-[#101218]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
              Industrial Updates & Bulk Pricing
            </p>
            <h3 className="mt-1 text-2xl font-bold text-white">
              Subscribe to Kaushal Lubricants Newsletter
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              Receive seasonal barrel pricing updates, technical lube guides, and restock alerts.
            </p>
          </div>
          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter business or personal email"
              className="flex-1 rounded-lg border border-zinc-700 bg-[#09090B] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF6B1A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] px-5 py-3 text-sm font-bold text-black hover:bg-[#FF7F38] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? "Subscribing..." : "Subscribe"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div className="space-y-4">
          <KaushalLogo />
          <p className="text-xs font-semibold text-[#FF6B1A]">
            Also operating as Kaushal Associates • Est. Mid-1990s
          </p>
          <p className="text-sm leading-relaxed text-zinc-400">
            Wholesale and retail supplier of genuine automotive and industrial lubricants in
            Makarpura GIDC, Vadodara.
          </p>
          <div className="space-y-2 text-xs text-zinc-400">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#FF6B1A] mt-0.5" />
              <span>
                {settings?.address ||
                  "36/1 & 36/29, Abhishek Complex, GIDC Vadsar Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
              <span>
                {settings?.phone ? settings.phone : "Phone: Pending confirmation by business owner"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
              <span>
                {settings?.email ? settings.email : "Email: Pending confirmation by business owner"}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#FF6B1A] mt-0.5" />
              <span>
                {settings?.openingHours ||
                  "Mon–Sat: ~8:30 AM – 7:00 PM / 7:30 PM | Sun: ~8:30 AM / 9:00 AM – 12:30 PM (Approximate)"}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Product Categories
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            <li>
              <Link href="/shop?category=engine-oils" className="hover:text-[#FF6B1A] transition-colors">
                Engine Oils
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=automotive-industrial-greases"
                className="hover:text-[#FF6B1A] transition-colors"
              >
                Automotive & Industrial Greases
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=gear-transmission-oils"
                className="hover:text-[#FF6B1A] transition-colors"
              >
                Gear & Transmission Oils
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=hydraulic-industrial-fluids"
                className="hover:text-[#FF6B1A] transition-colors"
              >
                Hydraulic & Industrial Fluids
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=coolants-specialty-products"
                className="hover:text-[#FF6B1A] transition-colors"
              >
                Coolants & Specialty Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="font-semibold text-[#FF6B1A] hover:underline">
                Explore All Categories →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Customer Portal
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            <li>
              <Link href="/account" className="hover:text-[#FF6B1A] transition-colors">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="hover:text-[#FF6B1A] transition-colors">
                Order History & Invoices
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-[#FF6B1A] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-[#FF6B1A] transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-[#FF6B1A] transition-colors">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link href="/brands" className="hover:text-[#FF6B1A] transition-colors">
                Lubricant Brands
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#FF6B1A] transition-colors">
                Bulk Enquiry & Support
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Company & Policies
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            <li>
              <Link href="/about" className="hover:text-[#FF6B1A] transition-colors">
                About Kaushal Lubricants
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-[#FF6B1A] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className="hover:text-[#FF6B1A] transition-colors">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/shipping-and-return-policy"
                className="hover:text-[#FF6B1A] transition-colors"
              >
                Shipping & Return Policy
              </Link>
            </li>
          </ul>

          {/* Dedicated Admin Dashboard Card */}
          <div className="mt-5 rounded-xl border border-zinc-800 bg-[#13151B] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF6B1A]/15 text-[#FF6B1A]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Admin Login
                </p>
                <p className="text-[11px] text-zinc-400">Secure authentication</p>
              </div>
            </div>
            <Link
              href="/admin"
              className="flex w-full items-center justify-between rounded-lg border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-2 text-xs font-bold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black transition-colors"
            >
              <span>Admin Dashboard Access</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom copyright */}
      <div className="border-t border-zinc-800/80 px-4 py-5 text-center text-xs text-zinc-500">
        © 2026 Kaushal Lubricants — Makarpura Industrial Estate, Vadodara,
        Gujarat, India. All rights reserved.
      </div>
    </footer>
  );
}

