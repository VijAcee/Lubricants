import React from "react";
import { ImageOff } from "lucide-react";

export function ProductImagePlaceholder({
  label,
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#F8F9FA] px-4 text-center select-none">
      <div
        className={`flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#4B5563] ${
          compact ? "h-9 w-9 mb-1.5" : "h-12 w-12 mb-3"
        }`}
      >
        <ImageOff className={compact ? "h-4 w-4 text-[#C8102E]/70" : "h-6 w-6 text-[#C8102E]/70"} />
      </div>
      <p
        className={`font-bold text-[#1A1A1A] ${
          compact ? "text-[10px] leading-tight" : "text-xs sm:text-sm"
        }`}
      >
        Product image coming soon
      </p>
      {!compact && label && (
        <p className="mt-1 max-w-[220px] truncate text-[11px] text-[#4B5563]">{label}</p>
      )}
    </div>
  );
}
