import React from "react";
import { BranchSlug } from "@/types/database";

export type LogoVariant = "main" | BranchSlug;

interface BrandLogoProps {
  variant?: LogoVariant;
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}

// One shared logo for both branches; branch pages only add a coloured name pill.
export function BrandLogo({
  variant = "main",
  inverted = false,
  compact = false,
  className = "",
}: BrandLogoProps) {
  const isKd = variant === "kamphaeng-din";
  const branchLabel =
    variant === "klong-mae-kha"
      ? "KLONG MAE KHA"
      : variant === "kamphaeng-din"
        ? "KAMPHAENG DIN"
        : null;

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src="/images/logos/nonoteru-logo.jpg"
        alt="Nono Teru Hostel Chiang Mai"
        width={44}
        height={44}
        className={`h-11 w-11 shrink-0 rounded-full bg-white object-contain ${
          inverted ? "ring-2 ring-white/60" : "ring-1 ring-[#D4E7DE]"
        }`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-base font-bold tracking-[0.16em] sm:text-lg ${
            inverted ? "text-white" : isKd ? "text-[#4A4E3D]" : "text-[#1E4D3B]"
          }`}
        >
          NONOTERU
        </span>
        {branchLabel
          ? !compact && (
              <span
                className={`mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${
                  inverted
                    ? "bg-white/20 text-white"
                    : isKd
                      ? "bg-[#6B705C] text-white"
                      : "bg-[#1E4D3B] text-white"
                }`}
              >
                {branchLabel}
              </span>
            )
          : !compact && (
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
