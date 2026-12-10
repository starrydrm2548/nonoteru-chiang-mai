"use client";

import React from "react";
import Link from "next/link";
import {
  BedDouble,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
} from "lucide-react";
import { Branch, BranchSlug, RoomType } from "@/types/database";
import { MOCK_BRANCHES, MOCK_ROOM_TYPES } from "@/data/mockData";
import { BOOKING_ENABLED } from "@/lib/features";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BrandLogo } from "./BrandLogo";
import { BranchBadge } from "./BranchBadge";
import { QuickBookingBar } from "./QuickBookingBar";
import { RoomCard } from "./RoomCard";
import { SmartChatBar } from "./SmartChatBar";

interface BranchPageViewProps {
  branchSlug: BranchSlug;
  branch?: Branch;
  rooms?: RoomType[];
}

export function BranchPageView({
  branchSlug,
  branch: initialBranch,
  rooms: initialRooms,
}: BranchPageViewProps) {
  const { locale, t } = useLanguage();

  const branch =
    initialBranch ?? MOCK_BRANCHES.find((b) => b.slug === branchSlug)!;
  const branchRooms =
    initialRooms ??
    MOCK_ROOM_TYPES.filter((r) => r.branch_id === branch.id);
  const isKmk = branch.slug === "klong-mae-kha";
  const highlights = locale === "th" ? branch.highlights_th : branch.highlights_en;

  return (
    <div className="bg-[#F9FAF9]">
      {/* Branch Exclusive Hero */}
      <section
        className={`relative overflow-hidden pb-16 pt-10 text-white ${
          isKmk ? "bg-[#143327]" : "bg-[#4A4E3D]"
        }`}
      >
        <img
          src={branch.hero_image_url}
          alt={locale === "th" ? branch.name_th : branch.name_en}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          className={`absolute inset-0 ${
            isKmk
              ? "bg-gradient-to-r from-[#143327]/95 via-[#1E4D3B]/85 to-[#1E4D3B]/65"
              : "bg-gradient-to-r from-[#3D4032]/95 via-[#585C4B]/85 to-[#6B705C]/65"
          }`}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Anti-confusion branch exclusive banner */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-white/95 backdrop-blur-sm">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>{t.branchPage.branchExclusiveNotice}</span>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <BranchBadge branchSlug={branch.slug} />
                <BrandLogo variant={branch.slug} inverted />
              </div>

              <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {locale === "th" ? branch.name_th : branch.name_en}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
                {locale === "th" ? branch.description_th : branch.description_en}
              </p>

              <ul className="mt-6 space-y-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm text-white/95"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B1D1C3]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 backdrop-blur-md">
                <img
                  src={branch.building_image_url}
                  alt={locale === "th" ? branch.name_th : branch.name_en}
                  className="h-56 w-full rounded-2xl object-cover sm:h-64"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preselected Quick Booking Bar */}
      {BOOKING_ENABLED && <QuickBookingBar preselectedBranch={branch.slug} />}

      {/* Room Listings Exclusive to This Branch */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <BranchBadge branchSlug={branch.slug} size="sm" />
            <h2 className="mt-3 font-serif text-2xl font-bold text-[#143327] sm:text-3xl">
              {t.branchPage.roomsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#4C5F56]">
              {BOOKING_ENABLED
                ? t.branchPage.roomsSubtitle
                : t.branchPage.roomsSubtitleInfo}
            </p>
          </div>
        </div>

        {/* Lower Bunk Guarantee Callout (only where a room is lower-bunk only) */}
        {branchRooms.some((r) => r.is_lower_bunk_only) && (
        <div className="mb-8 flex flex-col items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-[#143327]">
            <BedDouble className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C2823] sm:text-base">
              {t.branchPage.dormLowerBunkNoticeTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A4E3D] sm:text-sm">
              {t.branchPage.dormLowerBunkNoticeDesc}
            </p>
          </div>
        </div>
        )}

        {/* Rooms Grid (Strictly only this branch's rooms) */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {branchRooms.map((room) => (
            <RoomCard key={room.id} room={room} branchSlug={branch.slug} />
          ))}
        </div>
      </section>

      {/* Smart Chat Pre-fill Section */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <SmartChatBar branch={branch} />
      </section>

      {/* Branch Location & Map Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#DCE8E2] bg-white shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <BranchBadge branchSlug={branch.slug} size="sm" />
                <h2 className="mt-4 font-serif text-2xl font-bold text-[#143327]">
                  {t.branchPage.locationTitle}
                </h2>
                <p className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed text-[#4C5F56]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4D3B]" />
                  <span>
                    {locale === "th" ? branch.address_th : branch.address_en}
                  </span>
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={branch.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition ${
                    isKmk
                      ? "bg-[#1E4D3B] hover:bg-[#143327]"
                      : "bg-[#6B705C] hover:bg-[#525645]"
                  }`}
                >
                  <span>{t.branchPage.openGoogleMaps}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-full border border-[#D4E7DE] px-5 py-2.5 text-sm font-semibold text-[#1E4D3B] hover:bg-[#F4F9F6]"
                >
                  {t.nav.contact}
                </Link>
              </div>
            </div>

            <div className="h-64 lg:col-span-6 lg:h-auto">
              <img
                src={branch.building_image_url}
                alt={locale === "th" ? branch.name_th : branch.name_en}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
