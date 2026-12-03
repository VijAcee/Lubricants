import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6 text-[#4B5563]">
      <h1 className="text-3xl font-extrabold text-[#1A1A1A]">Terms and Conditions</h1>
      <p className="text-xs text-[#4B5563]">
        Kaushal Lubricants (Kaushal Associates) — 36/1 &amp; 36/29, Abhishek Complex, GIDC Vadsar
        Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India
      </p>
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          By accessing and placing orders through Kaushal Lubricants, you agree to the terms
          outlined below. Note that sample/demo catalogue entries are displayed during initial
          store configuration until verified live pricing and inventory are published.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">1. Orders & Pricing</h2>
        <p>
          All prices are listed in Indian Rupees (INR). Orders are subject to stock availability
          and verification at dispatch. Applicable shipping charges and coupon discounts are
          computed at checkout prior to confirmation.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">2. Payments</h2>
        <p>
          Online payments (UPI, Cards, Net Banking) are processed via Razorpay with server-side
          signature verification. Cash on Delivery (COD) may be available for eligible orders.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">3. Industrial & Safety Usage</h2>
        <p>
          Customers are responsible for verifying equipment OEM viscosity grade compatibility and
          following standard industrial lubricant storage, handling, and disposal guidelines.
        </p>
      </div>
    </div>
  );
}

