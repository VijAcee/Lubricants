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
  Info,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { BUSINESS_INFO } from "@/lib/business-data";

function ContactFormInner() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || "";
  const { settings, showToast } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState(
    productSlug ? `Product Enquiry: ${productSlug}` : "Automotive / Industrial Lubricant Enquiry"
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const rawWa =
    settings?.whatsappNumber?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    "";
  const waDigits = rawWa.replace(/[^0-9]/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          subject,
          message,
          productSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to send enquiry.", "error");
      } else {
        setSubmitted(true);
        showToast("Enquiry submitted! Kaushal Lubricants will respond shortly.", "success");
      }
    } catch {
      showToast("Network error submitting enquiry.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-12">
      <div className="border-b border-zinc-800 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
            Wholesale &amp; Retail Support Desk
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">
            Contact Kaushal Lubricants / Kaushal Associates
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Visit our store in Makarpura GIDC, Vadodara or send an enquiry for Castrol, Shell,
            Mobil, Servo, HP, MAK, Gulf, Veedol, or SKF lubricants.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={BUSINESS_INFO.mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#13151B] px-4 py-2.5 text-xs font-bold text-white hover:border-[#FF6B1A]"
          >
            <Navigation className="h-4 w-4 text-[#FF6B1A]" />
            Get Directions
          </a>
          <a
            href="#enquiry-form"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-4 py-2.5 text-xs font-extrabold text-black hover:bg-[#FF7F38]"
          >
            Contact Us
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
        {/* Business Details & Map */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Kaushal Lubricants / Kaushal Associates
              </h2>
              <p className="text-xs text-[#FF6B1A] font-semibold mt-0.5">
                {BUSINESS_INFO.businessType} • Est. {BUSINESS_INFO.established}
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Address</p>
                  <p className="text-zinc-300 leading-relaxed">
                    {settings?.address || BUSINESS_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-white">Business Hours (Approximate)</p>
                  <p className="text-zinc-300 text-xs">
                    <strong>Monday–Saturday:</strong> 8:30 AM – 7:00 PM / 7:30 PM
                  </p>
                  <p className="text-zinc-300 text-xs">
                    <strong>Sunday:</strong> 8:30 AM / 9:00 AM – 12:30 PM
                  </p>
                  <div className="flex items-start gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[11px] text-amber-200/90">
                    <Info className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                    <span>{BUSINESS_INFO.openingHoursNote}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Phone</p>
                  <p className="text-zinc-400 text-xs">
                    {settings?.phone
                      ? settings.phone
                      : "Pending confirmation by the business owner (editable in Admin → Store Settings)"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p className="text-zinc-400 text-xs">
                    {settings?.email
                      ? settings.email
                      : "Pending confirmation by the business owner (editable in Admin → Store Settings)"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <a
                href={BUSINESS_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-4 py-2.5 text-xs font-extrabold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black transition-colors"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>

              {waDigits.length >= 10 && (
                <a
                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                    "Hello Kaushal Lubricants / Kaushal Associates, I would like to enquire about lubricants."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-black hover:bg-[#22c35e]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              )}
            </div>
          </div>

          {/* Google Maps Embed for Makarpura GIDC, Vadodara */}
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#13151B]">
            <iframe
              title="Kaushal Lubricants / Kaushal Associates - Makarpura GIDC, Vadodara"
              src={BUSINESS_INFO.mapsEmbedUrl}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Contact Enquiry Form */}
        <div className="lg:col-span-3" id="enquiry-form">
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 sm:p-8">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <h2 className="text-2xl font-extrabold text-white">Enquiry Received</h2>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  Your message has been logged in our database and is visible in the Kaushal
                  Lubricants Admin Desk.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage("");
                  }}
                  className="rounded-xl bg-[#FF6B1A] px-6 py-2.5 text-sm font-bold text-black cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-xl font-extrabold text-white">
                  Send a Wholesale or Retail Enquiry
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                      Workshop / Fleet / Company (Optional)
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. GIDC Engineering Works"
                      className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                    Message / Brand, Grade &amp; Requirement *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Mention required brand (Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, SKF), oil type (Engine, Hydraulic ISO 68, Grease, DEF), and quantity..."
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-6 py-3.5 text-sm font-extrabold text-black hover:bg-[#FF7F38] disabled:opacity-50 cursor-pointer"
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
