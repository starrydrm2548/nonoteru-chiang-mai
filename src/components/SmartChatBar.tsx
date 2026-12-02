"use client";

import React from "react";
import { MessageCircle, MessageSquare } from "lucide-react";
import { Branch } from "@/types/database";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getSmartChatUrls } from "@/data/mockData";

interface SmartChatBarProps {
  branch: Branch;
}

export function SmartChatBar({ branch }: SmartChatBarProps) {
  const { locale, t } = useLanguage();
  const isKmk = branch.slug === "klong-mae-kha";
  const { message, lineUrl, whatsappUrl } = getSmartChatUrls(
    branch.name_th,
    branch.name_en,
    locale
  );

  return (
    <div
      className={`rounded-3xl border p-6 sm:p-8 ${
        isKmk
          ? "border-[#CBE0D5] bg-[#F4F9F6]"
          : "border-[#DED6C8] bg-[#F8F5F0]"
      }`}
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h3 className="font-serif text-xl font-bold text-[#1C2823] sm:text-2xl">
            {t.branchPage.chatTitle}
          </h3>
          <p className="mt-1.5 text-sm text-[#4C5F56]">
            {t.branchPage.chatSubtitle}
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-dashed border-[#B1D1C3] bg-white px-3.5 py-2 text-xs text-[#3B4A43]">
            <span className="font-semibold text-[#1E4D3B]">Pre-filled:</span>
            <span className="italic">&ldquo;{message}&rdquo;</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={lineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#06C755] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#05b04b]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.branchPage.chatLine}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1fb858]"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{t.branchPage.chatWhatsApp}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
