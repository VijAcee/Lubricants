import React from "react";

interface KaushalLogoProps {
  className?: string;
  compact?: boolean;
  darkSurface?: boolean;
  size?: "md" | "lg";
}

export function KaushalLogo({
  className = "",
  compact = false,
  darkSurface = false,
  size = "md",
}: KaushalLogoProps) {
  const iconBoxSize =
    size === "lg" ? "h-16 w-16 sm:h-20 sm:w-20" : "h-14 w-14 sm:h-16 sm:w-16";

  return (
    <div className={`inline-flex items-center gap-3.5 select-none ${className}`}>
      <div
        className={`relative flex ${iconBoxSize} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C8102E]/20 bg-white shadow-sm`}
      >
        <img
          src="/images/kaushal-logo.png"
          alt="Kaushal Associates logo"
          className="h-full w-full object-contain"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`${
              size === "lg" ? "text-lg sm:text-xl" : "text-lg sm:text-xl"
            } font-extrabold tracking-tight ${
              darkSurface ? "text-white" : "text-[#1A1A1A]"
            }`}
          >
            KAUSHAL <span className="text-[#C8102E]">ASSOCIATES</span>
          </span>
          <span
            className={`mt-1 text-[11px] font-bold tracking-[0.18em] uppercase ${
              darkSurface ? "text-zinc-300" : "text-[#4B5563]"
            }`}
          >
            Authorised Lubricant Dealer
          </span>
        </div>
      )}
    </div>
  );
}
