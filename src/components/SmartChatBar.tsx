"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { Branch } from "@/types/database";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CENTRAL_CONTACT } from "@/data/mockData";

interface SmartChatBarProps {
  branch: Branch;
}

export function SmartChatBar({ branch }: SmartChatBarProps) {
  const { t } = useLanguage();
  const isKmk = branch.slug === "klong-mae-kha";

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
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={CENTRAL_CONTACT.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe0]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.branchPage.chatLine}</span>
          </a>

          <a
            href={CENTRAL_CONTACT.phoneHref}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-sm transition ${
              isKmk ? "bg-[#1E4D3B] hover:bg-[#143327]" : "bg-[#6B705C] hover:bg-[#525645]"
            }`}
          >
            <Phone className="h-4 w-4" />
            <span>{t.branchPage.chatWhatsApp}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
