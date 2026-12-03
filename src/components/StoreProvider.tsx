"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { BUSINESS_INFO } from "@/lib/business-data";

export interface StoreSettingsPublic {
  businessName: string;
  tagline: string;
  address: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  openingHours: string;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  settings: StoreSettingsPublic;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
}

const DEFAULT_SETTINGS: StoreSettingsPublic = {
  businessName: BUSINESS_INFO.name,
  tagline: BUSINESS_INFO.businessType,
  address: BUSINESS_INFO.address,
  whatsappNumber: BUSINESS_INFO.phones[0],
  phone: BUSINESS_INFO.primaryPhoneDisplay,
  email: BUSINESS_INFO.email,
  openingHours: BUSINESS_INFO.openingHoursDisplay,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  return (
    <StoreContext.Provider
      value={{
        settings: DEFAULT_SETTINGS,
        showToast,
      }}
    >
      {children}

      {/* Toast stack */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-4 py-3 text-sm font-semibold shadow-xl backdrop-blur-md transition-all ${
              t.type === "error"
                ? "border-red-300 bg-red-50 text-[#8B0000]"
                : t.type === "info"
                ? "border-[#E5E7EB] bg-white text-[#1A1A1A]"
                : "border-[#C8102E] bg-white text-[#1A1A1A]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
