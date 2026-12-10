"use client";

import React from "react";
import Link from "next/link";
import {
  BedDouble,
  Coffee,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wifi,
} from "lucide-react";
import { SplitHeroBanner } from "@/components/SplitHeroBanner";
import { QuickBookingBar } from "@/components/QuickBookingBar";
import { BranchBadge } from "@/components/BranchBadge";
import { BrandLogo } from "@/components/BrandLogo";
import { BOOKING_ENABLED } from "@/lib/features";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { MOCK_BRANCHES } from "@/data/mockData";

export default function HomePage() {
  const { locale, t } = useLanguage();

  const perkIcons = BOOKING_ENABLED
    ? [BedDouble, ShieldCheck, Sparkles, CreditCard]
    : [BedDouble, ShieldCheck, Coffee, MessageCircle];

  return (
    <div>
      {/* Split Hero Banner: 2 Side-by-Side Branch Cards */}
      <SplitHeroBanner />

      {/* Quick Booking Bar (Mandatory Branch Selection First) */}
      {BOOKING_ENABLED && <QuickBookingBar />}

      {/* Why Book Direct Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-2xl font-bold text-[#143327] sm:text-3xl">
            {BOOKING_ENABLED ? t.home.whyDirectTitle : t.home.infoTitle}
          </h2>
          <p className="mt-2.5 text-sm text-[#4C5F56] sm:text-base">
            {BOOKING_ENABLED ? t.home.whyDirectSubtitle : t.home.infoSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(BOOKING_ENABLED ? t.home.perks : t.home.perksInfo).map((perk, idx) => {
            const Icon = perkIcons[idx] ?? Sparkles;
            return (
              <div
                key={perk.title}
                className="rounded-3xl border border-[#DCE8E2] bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F3EE] text-[#1E4D3B]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1C2823]">
                  {perk.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4C5F56] sm:text-sm">
                  {perk.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Side-by-Side Branch Comparison Table/Cards */}
      <section className="border-y border-[#DCE8E2] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-2xl font-bold text-[#143327] sm:text-3xl">
              {t.home.quickCompareTitle}
            </h2>
            <p className="mt-2 text-sm text-[#4C5F56]">
              {t.home.quickCompareSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {MOCK_BRANCHES.map((branch) => {
              const isKmk = branch.slug === "klong-mae-kha";
              const highlights =
                locale === "th" ? branch.highlights_th : branch.highlights_en;

              return (
                <div
                  key={branch.id}
                  className={`rounded-3xl border p-6 sm:p-8 ${
                    isKmk
                      ? "border-[#CBE0D5] bg-[#F4F9F6]"
                      : "border-[#DED6C8] bg-[#F8F5F0]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <BrandLogo variant={branch.slug} />
                    <BranchBadge branchSlug={branch.slug} size="sm" />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#3B4A43]">
                    {locale === "th" ? branch.address_th : branch.address_en}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm text-[#1C2823]">
                    {highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isKmk ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
                          }`}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={`/${branch.slug}`}
                      className={`inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold text-white transition ${
                        isKmk
                          ? "bg-[#1E4D3B] hover:bg-[#143327]"
                          : "bg-[#6B705C] hover:bg-[#525645]"
                      }`}
                    >
                      {t.home.exploreBranch} →
                    </Link>
                    <Link
                      href={BOOKING_ENABLED ? `/book?branch=${branch.slug}` : "/contact"}
                      className="inline-flex items-center rounded-full border border-black/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C2823] hover:bg-black/5"
                    >
                      {BOOKING_ENABLED ? t.nav.bookNow : t.nav.contactUs}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Common Lounge & Beverage Corner Highlight (No cooking kitchen wording) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#CBE0D5] bg-[#E8F3EE] p-7 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1E4D3B]">
              <Coffee className="h-3.5 w-3.5" />
              <Wifi className="h-3.5 w-3.5" />
              <span>24/7 Common Lounge</span>
            </div>
            <h3 className="mt-3 font-serif text-xl font-bold text-[#143327] sm:text-2xl">
              {t.home.loungeNoteTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3B4A43]">
              {t.home.loungeNoteDesc}
            </p>
          </div>
          <Link
            href="/facilities"
            className="shrink-0 rounded-full bg-[#1E4D3B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#143327]"
          >
            {t.nav.facilities} →
          </Link>
        </div>
      </section>
    </div>
  );
}
