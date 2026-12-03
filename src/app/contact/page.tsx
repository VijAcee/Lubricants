"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  CheckCircle2,
  Navigation,
  UserCheck,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { BUSINESS_INFO } from "@/lib/business-data";
import { submitPublicEnquiry, type EnquiryDispatchResult } from "@/lib/enquiry";

function ContactFormInner() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || "";
  const { settings, showToast } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState(
    productSlug
      ? `Product Quote Enquiry: ${productSlug.replace(/-/g, " ")}`
      : "Automotive / Industrial Lubricant Enquiry",
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<EnquiryDispatchResult | null>(null);

  const waDigits = BUSINESS_INFO.phones[0].replace(/[^0-9]/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await submitPublicEnquiry({
      name,
      email,
      phone,
      company,
      subject,
      message,
    });
    setSubmitting(false);
    setDispatchResult(result);
    showToast(
      result.deliveredOnline
        ? "Enquiry delivered to Kaushal Associates!"
        : "Enquiry prepared! Use Email or WhatsApp below to send directly.",
      "success",
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-12">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
            Authorised Dealer Desk • Open Public Support
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
            Contact Kaushal Associates (Kaushal Lubricants)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4B5563]">
            Visit our depot in G.I.D.C. Makarpura, Vadodara or submit an enquiry for SERVO, Castrol,
            HP Lubricants, Shell, MAK Lubricants, Veedol, Mobil, Gulf, or SKF lubricants.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={BUSINESS_INFO.mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-4 py-2.5 text-xs font-bold text-[#1A1A1A] hover:border-[#C8102E]"
          >
            <Navigation className="h-4 w-4 text-[#C8102E]" />
            Get Directions
          </a>
          <a
            href="#enquiry-form"
            className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#8B0000]"
          >
            Send Enquiry
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
        {/* Business Details & Map */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">
                {BUSINESS_INFO.name} / {BUSINESS_INFO.alternateName}
              </h2>
              <p className="text-xs text-[#C8102E] font-semibold mt-0.5">
                {BUSINESS_INFO.businessType} • Est. {BUSINESS_INFO.established}
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <UserCheck className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1A1A1A]">Contact Person</p>
                  <p className="text-[#1A1A1A] font-bold">{BUSINESS_INFO.contactPerson}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1A1A1A]">Address</p>
                  <p className="text-[#4B5563] leading-relaxed">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1A1A1A]">Phone Numbers</p>
                  <p className="text-[#4B5563] text-xs font-semibold">
                    <a href="tel:+919374008322" className="hover:text-[#C8102E]">
                      +91 93740 08322
                    </a>{" "}
                    /{" "}
                    <a href="tel:+919825372103" className="hover:text-[#C8102E]">
                      +91 98253 72103
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1A1A1A]">Email</p>
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="text-[#C8102E] text-xs font-bold hover:underline"
                  >
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-[#1A1A1A]">Business Hours</p>
                  <p className="text-[#4B5563] text-xs">{BUSINESS_INFO.openingHoursDisplay}</p>
                  <p className="text-[11px] text-[#4B5563]">{BUSINESS_INFO.openingHoursNote}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <a
                href={BUSINESS_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#C8102E] bg-white px-4 py-2.5 text-xs font-extrabold text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>

              <a
                href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                  "Hello Kaushal Associates, I would like to enquire about industrial/automotive lubricants.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#8B0000]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA]">
            <iframe
              title="Kaushal Associates - GIDC Makarpura, Vadodara"
              src={BUSINESS_INFO.mapsEmbedUrl}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Contact Enquiry Form */}
        <div className="lg:col-span-3" id="enquiry-form">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 sm:p-8">
            {dispatchResult ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="text-2xl font-extrabold text-[#1A1A1A]">
                  {dispatchResult.deliveredOnline ? "Enquiry Submitted" : "Enquiry Prepared"}
                </h2>
                <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                  {dispatchResult.deliveredOnline
                    ? "Your enquiry has been sent to Kaushal Associates. You can also connect immediately via WhatsApp or Email:"
                    : "Send your pre-filled enquiry directly to kaushallube@yahoo.co.in or WhatsApp:"}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={dispatchResult.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8B0000]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                  <a
                    href={dispatchResult.mailtoHref}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#C8102E] bg-white px-5 py-2.5 text-sm font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white"
                  >
                    <Mail className="h-4 w-4" />
                    Open Email Client
                  </a>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setDispatchResult(null);
                      setMessage("");
                    }}
                    className="text-xs font-bold text-[#4B5563] underline hover:text-[#1A1A1A] cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-xl font-extrabold text-[#1A1A1A]">
                  Send a Wholesale or Retail Enquiry
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                      Workshop / Fleet / Company (Optional)
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. GIDC Engineering Works"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                    Message / Brand, Grade &amp; Requirement *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Mention required brand (SERVO, Castrol, HP Lubricants, Shell, MAK, Veedol), oil type (Engine, Hydraulic ISO 68, Grease, DEF), and quantity..."
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white p-3.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-[#8B0000] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending..." : "Submit Enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading...</div>}>
      <ContactFormInner />
    </Suspense>
  );
}
