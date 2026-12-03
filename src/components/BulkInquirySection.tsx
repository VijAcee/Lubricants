"use client";

import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  UserCheck,
  Send,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-data";
import { submitPublicEnquiry, type EnquiryDispatchResult } from "@/lib/enquiry";
import { useStore } from "@/components/StoreProvider";

export function BulkInquirySection() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [brandOrGrade, setBrandOrGrade] = useState("SERVO / Castrol / HP / Shell / MAK / Veedol");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<EnquiryDispatchResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await submitPublicEnquiry({
      name,
      company,
      phone,
      email,
      subject: `Bulk Inquiry: ${brandOrGrade}`,
      message: message || `Bulk inquiry from ${company || name} for ${brandOrGrade}`,
    });
    setSubmitting(false);
    setDispatchResult(result);
    showToast(
      result.deliveredOnline
        ? "Bulk inquiry sent! Kaushal H Patel's team will contact you shortly."
        : "Inquiry prepared! Choose Email or WhatsApp below to send directly.",
      "success",
    );
  };

  return (
    <section id="bulk-inquiry" className="mx-auto max-w-7xl px-4 sm:px-6 scroll-mt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
            Authorised Dealer Desk • Vadodara
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
            Contact &amp; Location — Request a Bulk Quote
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
            Direct trade pricing, 20L pails, 210L barrels, and technical grade matching from
            G.I.D.C. Makarpura, Vadodara.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 rounded-2xl sm:rounded-3xl border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:p-8 shadow-sm">
        {/* Column 1: Exact Authorised Dealer Business Card Details */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-6 min-w-0">
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D97706]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#D97706]">
                Authorised Multi-Brand Dealer
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-[#1A1A1A]">
                {BUSINESS_INFO.name}
              </h3>
              <p className="text-xs font-semibold text-[#C8102E]">
                Operating Division: {BUSINESS_INFO.alternateName}
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#4B5563]">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C8102E]/10 text-[#C8102E]">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                    Contact Person
                  </p>
                  <p className="font-extrabold text-[#1A1A1A]">{BUSINESS_INFO.contactPerson}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C8102E]/10 text-[#C8102E]">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                    Phone Numbers
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 font-bold text-[#1A1A1A]">
                    <a href="tel:+919374008322" className="hover:text-[#C8102E] transition-colors">
                      +91 93740 08322
                    </a>
                    <span className="text-[#4B5563]">/</span>
                    <a href="tel:+919825372103" className="hover:text-[#C8102E] transition-colors">
                      +91 98253 72103
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C8102E]/10 text-[#C8102E]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                    Email
                  </p>
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="font-bold text-[#C8102E] hover:text-[#8B0000] hover:underline"
                  >
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C8102E]/10 text-[#C8102E]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                    Office &amp; Depot Address
                  </p>
                  <p className="font-medium text-[#1A1A1A] leading-relaxed">
                    {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <a
            href={BUSINESS_INFO.mapsDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#C8102E] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
          >
            Open Google Maps Directions <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Column 2: Quick B2B Bulk Inquiry Form */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1A1A1A]">
            B2B Bulk Inquiry &amp; Barrel Rate Request
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
            Submit your oil grade, barrel quantity, or fleet requirement for immediate dealer
            pricing. No account required.
          </p>

          {dispatchResult ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <p className="text-base font-extrabold text-[#1A1A1A]">
                {dispatchResult.deliveredOnline
                  ? "Bulk Inquiry Delivered Successfully"
                  : "Bulk Inquiry Ready to Send"}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563]">
                {dispatchResult.deliveredOnline
                  ? "Your enquiry has been sent to Kaushal Associates. For faster dispatch confirmation, you may also send directly via WhatsApp or Email:"
                  : "Send your pre-filled inquiry directly to Kaushal H Patel via Email or WhatsApp:"}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href={dispatchResult.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#8B0000]"
                >
                  <MessageCircle className="h-4 w-4" /> Send via WhatsApp
                </a>
                <a
                  href={dispatchResult.mailtoHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C8102E] bg-white px-5 py-2.5 text-xs font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white"
                >
                  <Mail className="h-4 w-4" /> Open Email App
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDispatchResult(null);
                  setName("");
                  setCompany("");
                  setPhone("");
                  setEmail("");
                  setMessage("");
                }}
                className="text-xs font-bold text-[#4B5563] underline hover:text-[#1A1A1A] cursor-pointer"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Company / Workshop Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Makarpura Engineering Works"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="purchase@company.com"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Preferred Brand / Oil Grade *
                </label>
                <input
                  type="text"
                  required
                  value={brandOrGrade}
                  onChange={(e) => setBrandOrGrade(e.target.value)}
                  placeholder="e.g. Servo System 68 (210L), Castrol CRB, HP Enklo 68..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Quantity &amp; Requirement Details *
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Specify pack size (210L drums, 20L pails, 5L packs), monthly volume, and GST billing location..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3.5 text-sm text-[#1A1A1A] focus:border-[#C8102E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-[#4B5563]">
                  Direct dealer desk:{" "}
                  <strong className="text-[#1A1A1A]">kaushallube@yahoo.co.in</strong>
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-7 py-3 text-sm font-extrabold text-white shadow-md shadow-[#C8102E]/25 hover:bg-[#8B0000] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending Inquiry..." : "Request a Quote"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
