"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send } from "lucide-react";
import { useStore } from "./StoreProvider";
import { BUSINESS_INFO } from "@/lib/business-data";

export function WhatsAppWidget() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState(
    "Hello Kaushal Associates, I would like a quote for industrial/automotive lubricants."
  );

  const rawNumber =
    settings?.whatsappNumber?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    BUSINESS_INFO.phones[0];
  const cleanDigits = rawNumber.replace(/[^0-9]/g, "");

  const openWhatsAppWith = (msg: string) => {
    const url = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] max-w-80 sm:w-96 sm:max-w-none rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between bg-[#8B0000] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-5 w-5" />
              <div>
                <p className="text-sm font-bold leading-tight">Kaushal Associates Support</p>
                <p className="text-[11px] text-red-100">
                  Kaushal H Patel • G.I.D.C. Makarpura, Vadodara
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 hover:bg-white/15 cursor-pointer"
              aria-label="Close WhatsApp widget"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[#F8F9FA]">
            <p className="text-xs font-medium text-[#4B5563]">
              Quick WhatsApp Desk ({BUSINESS_INFO.phones[0]}):
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppWith(
                    "Hello Kaushal Associates, I want a quote for 210L drum / bulk industrial lubricant supply."
                  )
                }
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-left text-xs font-semibold text-[#1A1A1A] hover:border-[#C8102E] cursor-pointer"
              >
                Bulk / 210L Barrel Quote Inquiry
              </button>
              <button
                type="button"
                onClick={() =>
                  openWhatsAppWith(
                    "Hello Kaushal Associates, I need assistance selecting the right engine/hydraulic oil grade."
                  )
                }
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-left text-xs font-semibold text-[#1A1A1A] hover:border-[#C8102E] cursor-pointer"
              >
                Technical Grade &amp; Stock Assistance
              </button>
            </div>
            <textarea
              rows={2}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#1A1A1A] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openWhatsAppWith(customMessage)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#8B0000] transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </button>
              <Link
                href="/#bulk-inquiry"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#C8102E] px-3 py-2.5 text-xs font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
              >
                Quote Form
              </Link>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-[#C8102E]/30 hover:bg-[#8B0000] transition-all hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Dealer</span>
      </button>
    </div>
  );
}
