import React from "react";

interface BrandLogoBadgeProps {
  name: string;
  shortCode: string;
  accentColor: string;
  size?: "sm" | "md";
  variant?: "badge" | "logo-only";
}

const BRAND_LOGO_MAP: Array<{ match: string; src: string }> = [
  { match: "SERVO", src: "/images/brands/servo.png" },
  { match: "CASTROL", src: "/images/brands/castrol.svg" },
  { match: "HP", src: "/images/brands/hp-lubricants.png" },
  { match: "SHELL", src: "/images/brands/shell.svg" },
  { match: "MAK", src: "/images/brands/mak-lubricants.png" },
  { match: "VEEDOL", src: "/images/brands/veedol.png" },
  { match: "MOBIL", src: "/images/brands/mobil.png" },
  { match: "GULF", src: "/images/brands/gulf.png" },
  { match: "SKF", src: "/images/brands/skf.png" },
];

/** Resolves a brand short code to its local official logo path. */
function resolveBrandLogoSrc(shortCode: string): string | null {
  const key = shortCode.toUpperCase();
  const entry = BRAND_LOGO_MAP.find((item) => key.includes(item.match));
  return entry?.src ?? null;
}

export function BrandLogoBadge({
  name,
  shortCode,
  accentColor,
  size = "md",
  variant = "badge",
}: BrandLogoBadgeProps) {
  const logoSrc = resolveBrandLogoSrc(shortCode);

  if (variant === "logo-only") {
    const imgSizeClass =
      size === "sm" ? "h-9 w-auto max-w-[104px]" : "h-16 sm:h-20 w-auto max-w-[230px]";

    return logoSrc ? (
      <img
        src={logoSrc}
        alt={name}
        loading="lazy"
        className={`${imgSizeClass} object-contain transition-transform duration-300 group-hover:scale-105`}
      />
    ) : (
      <span
        className={`flex ${size === "sm" ? "h-9 px-3 text-xs" : "h-16 px-6 text-lg"} items-center justify-center rounded-xl font-black tracking-wide text-white shadow-sm`}
        style={{ backgroundColor: accentColor || "#C8102E" }}
      >
        {name}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white ${
        size === "sm" ? "px-3 py-2" : "px-3.5 py-2.5"
      } transition-all hover:border-[#C8102E] hover:shadow-md hover:shadow-[#C8102E]/10`}
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={`${name} logo`}
          loading="lazy"
          className={`${size === "sm" ? "h-7 w-14" : "h-8 w-16"} shrink-0 object-contain`}
        />
      ) : (
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-black tracking-tighter text-white shadow-sm"
          style={{ backgroundColor: accentColor || "#C8102E" }}
          aria-hidden="true"
        >
          {shortCode.slice(0, 3)}
        </span>
      )}
      <span className="text-xs sm:text-sm font-extrabold tracking-wide text-[#1A1A1A] truncate">
        {name}
      </span>
    </div>
  );
}
