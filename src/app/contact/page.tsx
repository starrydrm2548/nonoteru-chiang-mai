"use client";

import React from "react";
import {
  CalendarCheck,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BranchBadge } from "@/components/BranchBadge";
import { CENTRAL_CONTACT, MOCK_BRANCHES } from "@/data/mockData";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ContactPage() {
  const { locale } = useLanguage();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Top Central Contact Section */}
      <div className="rounded-3xl border border-[#CBE0D5] bg-white p-6 shadow-soft sm:p-10">
        <div className="text-center">
          <span className="rounded-full bg-[#E8F3EE] px-4 py-1 text-xs font-semibold text-[#1E4D3B]">
            CENTRAL CONCIERGE · BOTH BRANCHES
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#143327] sm:text-4xl">
            {locale === "th"
              ? "ช่องทางติดต่อส่วนกลาง NONOTERU CHIANG MAI"
              : "Central Contact Channels"}
          </h1>
          <p className="mt-2 text-sm text-[#4C5F56]">
            {locale === "th"
              ? "ใช้ช่องทางติดต่อเดียวกันทั้ง 2 สาขา ทักแชท Facebook โทรหาเรา หรือจองผ่าน Booking.com ได้เลย"
              : "One contact for both branches. Message us on Facebook, call, or book on Booking.com."}
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={CENTRAL_CONTACT.phoneHref}
            className="flex items-center gap-3 rounded-2xl border border-[#DCE8E2] bg-[#F9FAF9] p-4 hover:border-[#1E4D3B]"
          >
            <Phone className="h-5 w-5 text-[#1E4D3B]" />
            <div>
              <p className="text-[11px] font-semibold text-[#549178]">
                {locale === "th" ? "โทรศัพท์" : "PHONE"}
              </p>
              <p className="text-sm font-bold text-[#1C2823]">
                {CENTRAL_CONTACT.phone}
              </p>
            </div>
          </a>

          <a
            href={`mailto:${CENTRAL_CONTACT.email}`}
            className="flex items-center gap-3 rounded-2xl border border-[#DCE8E2] bg-[#F9FAF9] p-4 hover:border-[#1E4D3B]"
          >
            <Mail className="h-5 w-5 text-[#1E4D3B]" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#549178]">EMAIL</p>
              <p className="truncate text-sm font-bold text-[#1C2823]">
                {CENTRAL_CONTACT.email}
              </p>
            </div>
          </a>

          <a
            href={CENTRAL_CONTACT.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-[#DCE8E2] bg-[#F9FAF9] p-4 hover:border-[#1877F2]"
          >
            <MessageCircle className="h-5 w-5 text-[#1877F2]" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#549178]">FACEBOOK</p>
              <p className="truncate text-sm font-bold text-[#1C2823]">
                Nono Teru Hostel
              </p>
            </div>
          </a>

          <a
            href={CENTRAL_CONTACT.bookingComUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-[#DCE8E2] bg-[#F9FAF9] p-4 hover:border-[#003580]"
          >
            <CalendarCheck className="h-5 w-5 text-[#003580]" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#549178]">BOOKING.COM</p>
              <p className="truncate text-sm font-bold text-[#1C2823]">
                {locale === "th" ? "จองผ่าน Booking.com" : "Book on Booking.com"}
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Bottom 2-Column Branch Map, Facade & Smart Pre-filled Chat */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {MOCK_BRANCHES.map((branch) => {
          const isKmk = branch.slug === "klong-mae-kha";

          return (
            <div
              key={branch.id}
              className={`overflow-hidden rounded-3xl border bg-white shadow-card ${
                isKmk ? "border-[#CBE0D5]" : "border-[#DED6C8]"
              }`}
            >
              <div className="relative h-56 w-full">
                <img
                  src={branch.building_image_url}
                  alt={locale === "th" ? branch.name_th : branch.name_en}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4">
                  <BranchBadge branchSlug={branch.slug} />
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <BrandLogo variant={branch.slug} />

                <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-[#4C5F56]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4D3B]" />
                  <span>
                    {locale === "th" ? branch.address_th : branch.address_en}
                  </span>
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={branch.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white ${
                      isKmk ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
                    }`}
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  <a
                    href={CENTRAL_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Facebook</span>
                  </a>

                  <a
                    href={CENTRAL_CONTACT.phoneHref}
                    className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#1C2823]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>{CENTRAL_CONTACT.phone}</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
