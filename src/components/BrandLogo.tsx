import React from "react";

interface BrandLogoProps {
  compact?: boolean;
  tone?: "dark" | "light";
  className?: string;
}

export function BrandLogo({
  compact = false,
  tone = "dark",
  className = "",
}: BrandLogoProps) {
  const isLight = tone === "light";
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm transition-transform ${
          isLight
            ? "bg-white/15 ring-1 ring-white/25"
            : "bg-gradient-to-br from-[#0F766E] to-[#14B8A6] shadow-[#0F766E]/20"
        }`}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Minimalist stylized tooth silhouette */}
          <path
            d="M16 5.2C13.6 5.2 12.1 4 9.7 4C6.5 4 4.5 6.8 4.8 10.6C5.1 14.2 6.8 17.5 8.1 21.8C8.9 24.5 9.7 27.6 11.4 27.6C13.1 27.6 13.7 24.1 14.4 21.4C14.8 19.9 15.3 19.1 16 19.1C16.7 19.1 17.2 19.9 17.6 21.4C18.3 24.1 18.9 27.6 20.6 27.6C22.3 27.6 23.1 24.5 23.9 21.8C25.2 17.5 26.9 14.2 27.2 10.6C27.5 6.8 25.5 4 22.3 4C19.9 4 18.4 5.2 16 5.2Z"
            fill="#FFFFFF"
            fillOpacity="0.96"
          />
          {/* Subtle smile / gum curve accent */}
          <path
            d="M9.6 13.2C11.4 15.2 13.6 16.1 16 16.1C18.4 16.1 20.6 15.2 22.4 13.2"
            stroke="#0F766E"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="22.8" cy="9.2" r="1.6" fill="#CCFBF1" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[17px] font-extrabold tracking-tight ${
            isLight ? "text-white" : "text-slate-900"
          }`}
        >
          DENT &apos;N&apos; <span className={isLight ? "text-[#99F6E4]" : "text-[#0F766E]"}>GUM</span>
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.08em] uppercase ${
              isLight ? "text-teal-100/80" : "text-slate-500"
            }`}
          >
            Dr. Akshat Sharma
          </span>
        )}
      </span>
    </span>
  );
}
