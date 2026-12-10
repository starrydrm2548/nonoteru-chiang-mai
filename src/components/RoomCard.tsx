"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Users,
} from "lucide-react";
import { BranchSlug, RoomType } from "@/types/database";
import { BOOKING_ENABLED } from "@/lib/features";
import { CENTRAL_CONTACT, MOCK_BRANCHES } from "@/data/mockData";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatTHB } from "@/lib/pricing";

interface RoomCardProps {
  room: RoomType;
  branchSlug: BranchSlug;
}

export function RoomCard({ room, branchSlug }: RoomCardProps) {
  const { locale, t } = useLanguage();
  const [imgIdx, setImgIdx] = useState(0);

  const isKmk = branchSlug === "klong-mae-kha";
  const images = room.images.length > 0 ? room.images : [];
  const amenities = locale === "th" ? room.amenities_th : room.amenities_en;

  const threeNightRule = room.multi_night_discounts?.find(
    (d) => d.min_nights === 3
  );

  const branch = MOCK_BRANCHES.find((b) => b.slug === branchSlug);
  const inquiryMessage =
    locale === "th"
      ? `สนใจสอบถามห้อง ${room.name_th} ${branch?.name_th ?? ""}`
      : `Hello, I'm interested in the ${room.name_en} at NONOTERU ${branch?.name_en ?? ""}`;
  const inquiryUrl = `${CENTRAL_CONTACT.lineBaseUrl}${encodeURIComponent(inquiryMessage)}`;

  const nextImage = () => {
    setImgIdx((prev) => (prev + 1) % images.length);
  };
  const prevImage = () => {
    setImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white shadow-card transition hover:shadow-soft ${
        isKmk ? "border-[#D4E7DE]" : "border-[#DED6C8]"
      }`}
    >
      {/* Image Gallery Carousel */}
      <div className="relative h-64 w-full overflow-hidden bg-[#EEF5F2] sm:h-72">
        {images[imgIdx] && (
          <img
            src={images[imgIdx]}
            alt={locale === "th" ? room.name_th : room.name_en}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

        {/* Category Badge */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm ${
              isKmk ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
            }`}
          >
            {t.categories[room.category]}
          </span>
          {room.is_lower_bunk_only && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-[#143327] shadow-sm">
              <BedDouble className="h-3.5 w-3.5" />
              <span>{t.home.lowerBunkBadge}</span>
            </span>
          )}
        </div>

        {/* Multi-night promo badge */}
        {BOOKING_ENABLED && threeNightRule && (
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1E4D3B] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#347259]" />
              {t.branchPage.multiNightPromo.replace(
                "{percent}",
                String(threeNightRule.discount_percent)
              )}
            </span>
          </div>
        )}

        {/* Carousel controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#143327] shadow-sm transition hover:bg-white"
              aria-label="Previous room photo"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#143327] shadow-sm transition hover:bg-white"
              aria-label="Next room photo"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-4 right-4 flex gap-1.5">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    i === imgIdx ? "bg-white w-4" : "bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Room Details */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-xl font-bold text-[#1C2823]">
              {locale === "th" ? room.name_th : room.name_en}
            </h3>
            {BOOKING_ENABLED && (
            <div className="shrink-0 text-right">
              <p
                className={`text-xl font-bold ${
                  isKmk ? "text-[#1E4D3B]" : "text-[#525645]"
                }`}
              >
                {formatTHB(room.base_price)}
              </p>
              <p className="text-[11px] text-[#5B7066]">
                {t.branchPage.perNight}
              </p>
            </div>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#4C5F56]">
            <span className="inline-flex items-center gap-1 font-medium">
              <Users className="h-3.5 w-3.5 text-[#1E4D3B]" />
              {t.branchPage.upToGuests.replace(
                "{count}",
                String(room.max_guests)
              )}
            </span>
            {BOOKING_ENABLED && room.extra_guest_fee > 0 && (
              <span className="rounded-full bg-[#F4F9F6] px-2.5 py-0.5 text-[11px] text-[#3B4A43]">
                {t.branchPage.extraGuestNote.replace(
                  "{fee}",
                  formatTHB(room.extra_guest_fee)
                )}
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#4C5F56]">
            {locale === "th" ? room.description_th : room.description_en}
          </p>

          {/* Amenities */}
          <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {amenities.slice(0, 6).map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs text-[#3B4A43]"
              >
                <Check
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isKmk ? "text-[#1E4D3B]" : "text-[#6B705C]"
                  }`}
                />
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 border-t border-[#EEF4F1] pt-4">
          <Link
            href={
              BOOKING_ENABLED
                ? `/book?branch=${branchSlug}&room=${room.slug}`
                : inquiryUrl
            }
            {...(BOOKING_ENABLED
              ? {}
              : { target: "_blank", rel: "noopener noreferrer" })}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition ${
              isKmk
                ? "bg-[#1E4D3B] hover:bg-[#143327]"
                : "bg-[#6B705C] hover:bg-[#525645]"
            }`}
          >
            <span>
              {BOOKING_ENABLED
                ? t.branchPage.bookThisRoom
                : t.branchPage.inquireThisRoom}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
