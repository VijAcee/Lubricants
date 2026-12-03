import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping and Return Policy",
};

export default function ShippingReturnPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6 text-[#4B5563]">
      <h1 className="text-3xl font-extrabold text-[#1A1A1A]">Shipping and Return Policy</h1>
      <p className="text-xs text-[#4B5563]">
        Kaushal Lubricants (Kaushal Associates) — 36/1 &amp; 36/29, Abhishek Complex, GIDC Vadsar
        Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India
      </p>
      <div className="space-y-4 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">1. Dispatch & Freight</h2>
        <p>
          Orders are dispatched from our Makarpura Industrial Estate, Vadodara facility. Standard
          shipping rates and free-shipping thresholds are configured in Store Settings and shown
          clearly in your Shopping Cart and Checkout summary before payment.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">2. Order Tracking</h2>
        <p>
          Every confirmed order receives a unique Order Number (e.g. <code>KL-XXXX</code>) that can
          be tracked anytime via the Track Order page or My Account → Order History.
        </p>
        <h2 className="text-lg font-bold text-[#1A1A1A] pt-2">3. Returns, Damaged Drums & Cancellations</h2>
        <p>
          Sealed, unopened lubricant cans, pails, and barrels damaged in transit or delivered in an
          incorrect grade may be reported within 48 hours of delivery via Contact Us or WhatsApp
          Support. Unsealed or contaminated containers cannot be accepted for return due to
          industrial quality standards. Approved refunds for prepaid Razorpay orders are processed back
          to the original payment method.
        </p>
      </div>
    </div>
  );
}

