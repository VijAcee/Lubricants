import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6 text-[#4B5563]">
      <h1 className="text-3xl font-extrabold text-[#1A1A1A]">Privacy Policy</h1>
      <p className="text-xs text-[#4B5563]">
        Kaushal Lubricants (Kaushal Associates) — 36/1 &amp; 36/29, Abhishek Complex, GIDC Vadsar
        Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India
      </p>
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          Kaushal Lubricants collects customer contact, shipping, billing, and order details solely
          to fulfill lubricant orders, issue tax invoices, provide order tracking, and respond to
          industrial or automotive product enquiries.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">1. Information We Collect</h2>
        <p>
          When you register or place an order, we store your name, email address, phone number,
          shipping/billing address, and optional GSTIN. Payment card or UPI credentials are processed
          directly by Razorpay when online payment is enabled and are never stored on our servers.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">2. Cookies & Session Security</h2>
        <p>
          We use HTTP-only authentication cookies for account security and cart session cookies so
          your shopping cart remains preserved between visits.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">3. Contact for Data Requests</h2>
        <p>
          To update or delete your customer profile data, please use your My Account portal or submit
          a request via our Contact Us page.
        </p>
      </div>
    </div>
  );
}

