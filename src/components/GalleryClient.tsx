"use client";

import React, { useState } from "react";
import { BranchBadge } from "@/components/BranchBadge";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BranchSlug, GalleryItem } from "@/types/database";

type FilterOption = "all" | BranchSlug;

interface GalleryClientProps {
  items: GalleryItem[];
}

export function GalleryClient({ items }: GalleryClientProps) {
  const { locale } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>("all");

  const filteredItems =
    filter === "all"
      ? items
      : items.filter((item) => item.branch_slug === filter);

  const filterButtons: { key: FilterOption; labelTh: string; labelEn: string }[] = [
    { key: "all", labelTh: "ทั้งหมด", labelEn: "All" },
    { key: "klong-mae-kha", labelTh: "สาขาคลองแม่ข่า", labelEn: "Klong Mae Kha" },
    { key: "kamphaeng-din", labelTh: "สาขากำแพงดิน", labelEn: "Kamphaeng Din" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-serif text-3xl font-bold text-[#143327] sm:text-4xl">
          {locale === "th"
            ? "แกลเลอรีบรรยากาศและห้องพัก"
            : "Gallery & Spaces"}
        </h1>
        <p className="mt-2 text-sm text-[#4C5F56] sm:text-base">
          {locale === "th"
            ? "ทุกภาพระบุป้ายกำกับสาขาและโซนห้องพักอย่างชัดเจน เพื่อไม่ให้สับสนระหว่าง 2 สาขา"
            : "Every photo is clearly tagged with its branch and room zone."}
        </p>

        {/* Filter Bar */}
        <div className="mt-6 inline-flex flex-wrap justify-center gap-2 rounded-full border border-[#D4E7DE] bg-white p-1.5 shadow-sm">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setFilter(btn.key)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
                filter === btn.key
                  ? btn.key === "kamphaeng-din"
                    ? "bg-[#6B705C] text-white"
                    : "bg-[#1E4D3B] text-white"
                  : "text-[#3B4A43] hover:bg-[#F4F9F6]"
              }`}
            >
              {locale === "th" ? btn.labelTh : btn.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => (
          <figure
            key={item.id}
            className="group overflow-hidden rounded-3xl border border-[#DCE8E2] bg-white shadow-card"
          >
            <div className="relative h-64 overflow-hidden">
              <img
                loading="lazy"
                decoding="async"
                src={item.image_url}
                alt={locale === "th" ? item.room_label_th : item.room_label_en}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute left-3 top-3">
                <BranchBadge branchSlug={item.branch_slug} size="sm" />
              </div>
            </div>
            <figcaption className="p-4">
              <p className="text-xs font-semibold text-[#549178]">
                {locale === "th" ? item.building_label_th : item.building_label_en}
              </p>
              <p className="mt-1 font-serif text-lg font-bold text-[#1C2823]">
                {locale === "th" ? item.room_label_th : item.room_label_en}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
