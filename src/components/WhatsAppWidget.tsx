"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, AlertCircle } from "lucide-react";
import { useStore } from "./StoreProvider";

export function WhatsAppWidget() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState(
    "Hello Kaushal Lubricants, I would like assistance regarding industrial/automotive lubricants."
  );

  const rawNumber =
    settings?.whatsappNumber?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    "";
  const cleanDigits = rawNumber.replace(/[^0-9]/g, "");
  const isConfigured = cleanDigits.length >= 10;

  const openWhatsAppWith = (msg: string) => {
    if (!isConfigured) return;
    const url = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-80 sm:w-96 rounded-2xl border border-zinc-700/80 bg-[#13151B] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#128C7E] to-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-5 w-5" />
              <div>
                <p className="text-sm font-bold leading-tight">Kaushal Lubricants Support</p>
                <p className="text-[11px] text-emerald-100">
                  Kaushal Associates • Makarpura GIDC, Vadodara
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 hover:bg-white/10"
              aria-label="Close WhatsApp widget"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {!isConfigured ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <p>
                    Verified WhatsApp Business number has not been added yet. Store owners can add
                    their verified number in <strong>Admin → Store Settings</strong> or{" "}
                    <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code>.
                  </p>
                </div>
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="inline-block rounded-md bg-[#FF6B1A] px-3 py-1.5 font-bold text-black hover:bg-[#FF7F38]"
                >
                  Open Contact Enquiry Form →
                </Link>
              </div>
            ) : (
              <>
                <p className="text-xs text-zinc-400">
                  Select a quick topic or send a custom WhatsApp enquiry:
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppWith(
                        "Hello Kaushal Lubricants, I want to enquire about bulk/210L drum pricing."
                      )
                    }
                    className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:border-[#FF6B1A]/60"
                  >
                    📦 Bulk / 210L Drum Quote Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppWith(
                        "Hello Kaushal Lubricants, I need assistance with my order status or invoice."
                      )
                    }
                    className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:border-[#FF6B1A]/60"
                  >
                    🚚 Order & Dispatch Assistance
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-2.5 text-xs text-white focus:border-[#FF6B1A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => openWhatsAppWith(customMessage)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-bold text-black hover:bg-[#22c35e] transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-black shadow-xl shadow-black/50 ring-2 ring-[#25D366]/30 hover:scale-105 transition-transform cursor-pointer"
        aria-label="WhatsApp Support"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Support</span>
      </button>
    </div>
  );
}

