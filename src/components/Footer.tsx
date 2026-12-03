"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, UserCheck, ArrowRight, Clock } from "lucide-react";
import { KaushalLogo } from "./KaushalLogo";
import { useStore } from "./StoreProvider";
import { BUSINESS_INFO } from "@/lib/business-data";
import { submitPublicEnquiry } from "@/lib/enquiry";

export function Footer() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    const result = await submitPublicEnquiry({
      name: "Industrial Rate Alert Subscriber",
      phone: "Not specified",
      email: email.trim(),
      subject: "Request Industrial Barrel Pricing Updates",
      message: `Please add ${email.trim()} to Kaushal Associates bulk barrel & trade pricing updates.`,
    });
    setSubmitting(false);
    setEmail("");
    showToast(
      result.deliveredOnline
        ? "Subscribed! Our team has received your email alert request."
        : "Email noted! You can also write directly to kaushallube@yahoo.co.in.",
      "success",
    );
  };

  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F8F9FA] text-[#4B5563]">
      {/* Deep Maroon industrial newsletter strip */}
      <div className="bg-[#8B0000] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Industrial Updates &amp; Bulk Barrel Pricing
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-white">
              Receive Technical Alerts from Kaushal Associates
            </h3>
            <p className="mt-1 text-sm text-red-100">
              Stay updated on SERVO, Castrol, HP, Shell, MAK &amp; Veedol industrial rate revisions.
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
              placeholder="Enter business email address"
              className="flex-1 rounded-lg border border-white/25 bg-white px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#4B5563] focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-white/30"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25 hover:bg-[#1A1A1A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? "Sending..." : "Subscribe"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div className="space-y-4">
          <KaushalLogo size="lg" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
            Authorised Multi-Brand Distributor &bull; Est. Mid-1990s
          </p>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            Genuine industrial and automotive lubricants for G.I.D.C. Makarpura industries, transport
            fleets, workshops, and OEM machinery.
          </p>
          <div className="space-y-2.5 text-xs text-[#4B5563]">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 shrink-0 text-[#C8102E]" />
              <span className="font-bold text-[#1A1A1A]">
                Contact: {BUSINESS_INFO.contactPerson}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#C8102E] mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#C8102E]" />
              <span>{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#C8102E]" />
              <a
                href={`mailto:${settings.email}`}
                className="font-semibold text-[#1A1A1A] hover:text-[#C8102E]"
              >
                {settings.email}
              </a>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#1A1A1A]">
            Product Categories
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
            <li>
              <Link href="/shop?category=engine-oils" className="hover:text-[#C8102E] transition-colors">
                Automotive Engine Oils
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=automotive-industrial-greases"
                className="hover:text-[#C8102E] transition-colors"
              >
                Industrial Greases
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=hydraulic-industrial-fluids"
                className="hover:text-[#C8102E] transition-colors"
              >
                Hydraulic &amp; Gear Oils
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=gear-transmission-oils"
                className="hover:text-[#C8102E] transition-colors"
              >
                Transmission &amp; Axle Oils
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=coolants-specialty-products"
                className="hover:text-[#C8102E] transition-colors"
              >
                Metal Working Fluids &amp; Coolants
              </Link>
            </li>
            <li>
              <Link href="/categories" className="font-bold text-[#C8102E] hover:text-[#8B0000]">
                Explore All Categories →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#1A1A1A]">
            Quick Navigation
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
            <li>
              <Link href="/" className="hover:text-[#C8102E] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#C8102E] transition-colors">
                All Lubricant Products
              </Link>
            </li>
            <li>
              <Link href="/brands" className="hover:text-[#C8102E] transition-colors">
                Authorised Brand Portfolio
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C8102E] transition-colors">
                About Kaushal Associates
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#C8102E] transition-colors">
                Request a Bulk Quote
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#1A1A1A]">
            Company &amp; Policies
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
            <li>
              <Link href="/privacy-policy" className="hover:text-[#C8102E] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className="hover:text-[#C8102E] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/shipping-and-return-policy"
                className="hover:text-[#C8102E] transition-colors"
              >
                Shipping &amp; Return Policy
              </Link>
            </li>
          </ul>

          <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1A1A1A]">
              <Clock className="h-4 w-4 text-[#C8102E]" />
              Dealer Hours
            </div>
            <p className="text-xs text-[#4B5563] leading-relaxed">{settings.openingHours}</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] hover:underline pt-1"
            >
              Contact Dealer Desk <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom maroon bar */}
      <div className="bg-[#8B0000] px-4 py-4 text-center text-xs text-red-100">
        © 2026 Kaushal Associates (Kaushal Lubricants) — 36/29, Abhishek Complex, G.I.D.C. Vadsar
        Main Road, Makarpura, Vadodara - 390 010.
      </div>
    </footer>
  );
}
