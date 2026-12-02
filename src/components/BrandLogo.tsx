import React from "react";
import { BranchSlug } from "@/types/database";

export type LogoVariant = "main" | BranchSlug;

interface BrandLogoProps {
  variant?: LogoVariant;
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "main",
  inverted = false,
  compact = false,
  className = "",
}: BrandLogoProps) {
  if (variant === "klong-mae-kha") {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform ${
            inverted ? "bg-white/15 ring-1 ring-white/30" : "bg-[#1E4D3B]"
          }`}
        >
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 13L16 6.5L24 13"
              stroke="#E8F3EE"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.5 18.5C9.5 15.8 12.5 15.8 15.5 18.5C18.5 21.2 21.5 21.2 25.5 18.5"
              stroke="#E8F3EE"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M6.5 24C9.5 21.3 12.5 21.3 15.5 24C18.5 26.7 21.5 26.7 25.5 24"
              stroke="#B1D1C3"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif text-base font-bold tracking-[0.16em] sm:text-lg ${
              inverted ? "text-white" : "text-[#1E4D3B]"
            }`}
          >
            NONOTERU
          </span>
          {!compact && (
            <span
              className={`mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${
                inverted
                  ? "bg-white/20 text-[#E8F3EE]"
                  : "bg-[#1E4D3B] text-white"
              }`}
            >
              KLONG MAE KHA
            </span>
          )}
        </div>
      </div>
    );
  }

  if (variant === "kamphaeng-din") {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform ${
            inverted ? "bg-white/15 ring-1 ring-white/30" : "bg-[#6B705C]"
          }`}
        >
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7.5 26V14.5C7.5 9.8 11.3 6 16 6C20.7 6 24.5 9.8 24.5 14.5V26"
              stroke="#F3EFE9"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 26V16.5C12 14.3 13.8 12.5 16 12.5C18.2 12.5 20 14.3 20 16.5V26"
              stroke="#DED6C8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M5.5 26H26.5"
              stroke="#F3EFE9"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif text-base font-bold tracking-[0.16em] sm:text-lg ${
              inverted ? "text-white" : "text-[#4A4E3D]"
            }`}
          >
            NONOTERU
          </span>
          {!compact && (
            <span
              className={`mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${
                inverted
                  ? "bg-white/20 text-[#F3EFE9]"
                  : "bg-[#6B705C] text-white"
              }`}
            >
              KAMPHAENG DIN
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          inverted ? "bg-white/15 ring-1 ring-white/30" : "bg-[#1E4D3B]"
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 5.5C11.2 10 9 14.8 9 19C9 22.9 12.1 26 16 26C19.9 26 23 22.9 23 19C23 14.8 20.8 10 16 5.5Z"
            stroke="#E8F3EE"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 11.5V26"
            stroke="#B1D1C3"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 18L19.5 15"
            stroke="#B1D1C3"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-base font-bold tracking-[0.18em] sm:text-lg ${
            inverted ? "text-white" : "text-[#1E4D3B]"
          }`}
        >
          NONOTERU
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] font-semibold tracking-[0.26em] ${
              inverted ? "text-[#D7E8E0]" : "text-[#549178]"
            }`}
          >
            CHIANG MAI
          </span>
        )}
      </div>
    </div>
  );
}
