"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { BranchSlug } from "@/types/database";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface BranchBadgeProps {
  branchSlug: BranchSlug;
  size?: "sm" | "md";
  showPin?: boolean;
  className?: string;
}

export function BranchBadge({
  branchSlug,
  size = "md",
  showPin = true,
  className = "",
}: BranchBadgeProps) {
  const { locale } = useLanguage();

  const isKmk = branchSlug === "klong-mae-kha";
  const label = isKmk
    ? locale === "th"
      ? "สาขาคลองแม่ข่า"
      : "Klong Mae Kha Branch"
    : locale === "th"
      ? "สาขากำแพงดิน"
      : "Kamphaeng Din Branch";

  const colorClasses = isKmk
    ? "bg-[#1E4D3B] text-white border-[#143327]"
    : "bg-[#6B705C] text-white border-[#525645]";

  const sizeClasses =
    size === "sm"
      ? "px-2.5 py-1 text-xs gap-1"
      : "px-3.5 py-1.5 text-xs sm:text-sm gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-wide shadow-sm ${colorClasses} ${sizeClasses} ${className}`}
    >
      {showPin && <MapPin className="h-3.5 w-3.5 shrink-0" />}
      <span>{label}</span>
    </span>
  );
}
