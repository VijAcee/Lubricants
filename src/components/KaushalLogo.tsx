import React from "react";

interface KaushalLogoProps {
  className?: string;
  compact?: boolean;
}

export function KaushalLogo({ className = "", compact = false }: KaushalLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF6B1A] to-[#CC4A00] shadow-lg shadow-[#FF6B1A]/20 ring-1 ring-white/15">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-7 w-7"
          aria-hidden="true"
        >
          {/* Hexagonal gear ring */}
          <path
            d="M20 4L33.856 12V28L20 36L6.144 28V12L20 4Z"
            stroke="#09090B"
            strokeWidth="2.5"
            fill="#121318"
          />
          {/* Precision oil drop inside gear */}
          <path
            d="M20 10.5C20 10.5 26 17.5 26 22C26 25.3137 23.3137 28 20 28C16.6863 28 14 25.3137 14 22C14 17.5 20 10.5 20 10.5Z"
            fill="#FF6B1A"
          />
          <path
            d="M18.2 21.5C18.2 23 19 24.3 20.2 24.8"
            stroke="#FFF7ED"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-base sm:text-lg font-extrabold tracking-wider text-white">
            KAUSHAL <span className="text-[#FF6B1A]">LUBRICANTS</span>
          </span>
          <span className="mt-0.5 text-[10px] font-semibold tracking-[0.22em] text-zinc-400 uppercase">
            Powering Industry
          </span>
        </div>
      )}
    </div>
  );
}

