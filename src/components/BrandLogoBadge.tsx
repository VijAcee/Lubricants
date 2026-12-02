import React from "react";

interface BrandLogoBadgeProps {
  name: string;
  shortCode: string;
  accentColor: string;
  size?: "sm" | "md";
}

export function BrandLogoBadge({
  name,
  shortCode,
  accentColor,
  size = "md",
}: BrandLogoBadgeProps) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#09090B] ${
        size === "sm" ? "px-3 py-2" : "px-4 py-2.5"
      } shadow-inner`}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-black tracking-tighter text-white ring-1 ring-white/15"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      >
        {shortCode.slice(0, 3)}
      </span>
      <span className="text-xs sm:text-sm font-extrabold tracking-wide text-white truncate">
        {name}
      </span>
    </div>
  );
}

