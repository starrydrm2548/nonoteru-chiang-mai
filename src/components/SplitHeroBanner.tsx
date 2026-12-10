"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, Sparkles } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BranchBadge } from "./BranchBadge";
import { BOOKING_ENABLED } from "@/lib/features";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { MOCK_BRANCHES } from "@/data/mockData";

export function SplitHeroBanner() {
  const { locale, t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#E8F3EE]/60 via-[#F9FAF9] to-[#F9FAF9] pb-16 pt-8 sm:pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Intro */}
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE0D5] bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#1E4D3B] shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#347259]" />
            {t.home.eyebrow}
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#143327] sm:text-4xl lg:text-5xl text-balance">
            {t.home.heroTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C5F56] sm:text-base">
            {BOOKING_ENABLED ? t.home.heroSubtitle : t.home.heroSubtitleInfo}
          </p>
        </div>

        {/* 2 Large Side-by-Side Split Hero Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {MOCK_BRANCHES.map((branch) => {
            const isKmk = branch.slug === "klong-mae-kha";
            return (
              <div
                key={branch.id}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 ${
                  isKmk
                    ? "border-[#CBE0D5] hover:border-[#1E4D3B]"
                    : "border-[#DED6C8] hover:border-[#6B705C]"
                }`}
              >
                {/* Hero Image */}
                <div className="relative h-64 w-full overflow-hidden sm:h-72">
                  <img
                    src={branch.hero_image_url}
                    alt={locale === "th" ? branch.name_th : branch.name_en}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                  {/* Top-left Branch Color Badge */}
                  <div className="absolute left-4 top-4">
                    <BranchBadge branchSlug={branch.slug} />
                  </div>

                  {/* Bottom Overlay Logo & Name */}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2 text-white">
                    <BrandLogo variant={branch.slug} inverted />
                    <p className="text-xs text-white/90 sm:text-sm">
                      {locale === "th" ? branch.tagline_th : branch.tagline_en}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-serif text-xl font-bold text-[#1C2823] sm:text-2xl">
                        {locale === "th" ? branch.name_th : branch.name_en}
                      </h2>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5F56]">
                      {locale === "th"
                        ? branch.description_th
                        : branch.description_en}
                    </p>

                    {/* Room Types Pill Highlight */}
                    <div
                      className={`mt-4 rounded-2xl border p-3.5 ${
                        isKmk
                          ? "border-[#D4E7DE] bg-[#F4F9F6]"
                          : "border-[#E3DDD2] bg-[#F8F5F0]"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B4A43]">
                        <BedDouble className="h-4 w-4 text-[#1E4D3B]" />
                        <span>
                          {isKmk
                            ? t.home.branchOneRoomSummary
                            : t.home.branchTwoRoomSummary}
                        </span>
                      </div>
                      {!isKmk && (
                        <p className="mt-1.5 inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1E4D3B] shadow-sm">
                          ★ {t.home.lowerBunkBadge}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/${branch.slug}`}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-sm transition ${
                        isKmk
                          ? "bg-[#1E4D3B] hover:bg-[#143327]"
                          : "bg-[#6B705C] hover:bg-[#525645]"
                      }`}
                    >
                      <span>{t.home.viewRooms}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>

                    <Link
                      href={BOOKING_ENABLED ? `/book?branch=${branch.slug}` : "/contact"}
                      className={`inline-flex items-center justify-center rounded-full border px-4 py-3 text-sm font-semibold transition ${
                        isKmk
                          ? "border-[#1E4D3B] text-[#1E4D3B] hover:bg-[#E8F3EE]"
                          : "border-[#6B705C] text-[#4A4E3D] hover:bg-[#F3EFE9]"
                      }`}
                    >
                      {BOOKING_ENABLED ? t.nav.bookNow : t.nav.contactUs}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
