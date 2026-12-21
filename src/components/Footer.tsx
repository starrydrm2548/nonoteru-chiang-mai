"use client";

import React from "react";
import Link from "next/link";
import { CalendarCheck, ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BranchBadge } from "./BranchBadge";
import { BOOKING_ENABLED } from "@/lib/features";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CENTRAL_CONTACT, MOCK_BRANCHES } from "@/data/mockData";

export function Footer() {
  const { locale, t } = useLanguage();

  return (
    <footer className="border-t border-[#DCE8E2] bg-[#F4F9F6] text-[#24362E]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <BrandLogo variant="main" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#4C5F56]">
              {t.footer.about}
            </p>
            <div className="mt-6 rounded-2xl border border-[#D4E7DE] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E4D3B]">
                {t.footer.centralContactTitle}
              </p>
              <div className="mt-3 space-y-2 text-sm text-[#3B4A43]">
                <a
                  href={CENTRAL_CONTACT.phoneHref}
                  className="flex items-center gap-2 hover:text-[#1E4D3B]"
                >
                  <Phone className="h-4 w-4 text-[#1E4D3B]" />
                  <span>{CENTRAL_CONTACT.phone}</span>
                </a>
                <a
                  href={`mailto:${CENTRAL_CONTACT.email}`}
                  className="flex items-center gap-2 hover:text-[#1E4D3B]"
                >
                  <Mail className="h-4 w-4 text-[#1E4D3B]" />
                  <span className="truncate">{CENTRAL_CONTACT.email}</span>
                </a>
                <a
                  href={CENTRAL_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#1E4D3B]"
                >
                  <MessageCircle className="h-4 w-4 text-[#1E4D3B]" />
                  <span>Facebook: Nono Teru Hostel</span>
                </a>
                <a
                  href={CENTRAL_CONTACT.bookingComUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#1E4D3B]"
                >
                  <CalendarCheck className="h-4 w-4 text-[#1E4D3B]" />
                  <span>Booking.com</span>
                </a>
              </div>
            </div>
          </div>

          {/* 2 Distinct Branches */}
          <div className="lg:col-span-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E4D3B]">
              {t.footer.branchesTitle}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {MOCK_BRANCHES.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#DCE8E2] bg-white p-4 shadow-card"
                >
                  <div>
                    <BranchBadge branchSlug={branch.slug} size="sm" />
                    <div className="mt-3">
                      <BrandLogo variant={branch.slug} compact />
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#4C5F56]">
                      {locale === "th" ? branch.address_th : branch.address_en}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#EEF4F1] pt-3 text-xs font-semibold">
                    <Link
                      href={`/${branch.slug}`}
                      className="text-[#1E4D3B] hover:underline"
                    >
                      {t.home.exploreBranch} →
                    </Link>
                    <a
                      href={branch.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#549178] hover:text-[#1E4D3B]"
                    >
                      <span>Map</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E4D3B]">
              {t.footer.linksTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3B4A43]">
              <li>
                <Link href="/" className="hover:text-[#1E4D3B] hover:underline">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/klong-mae-kha"
                  className="hover:text-[#1E4D3B] hover:underline"
                >
                  {t.nav.klongMaeKha}
                </Link>
              </li>
              <li>
                <Link
                  href="/kamphaeng-din"
                  className="hover:text-[#1E4D3B] hover:underline"
                >
                  {t.nav.kamphaengDin}
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-[#1E4D3B] hover:underline"
                >
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link
                  href="/facilities"
                  className="hover:text-[#1E4D3B] hover:underline"
                >
                  {t.nav.facilities}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#1E4D3B] hover:underline"
                >
                  {t.nav.contact}
                </Link>
              </li>
              {BOOKING_ENABLED && (
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center rounded-full border border-[#D4E7DE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E4D3B] hover:bg-[#E8F3EE]"
                >
                  {t.footer.staffPortal}
                </Link>
              </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#DCE8E2] pt-6 text-xs text-[#5B7066] sm:flex-row">
          <p>{t.footer.copyright}</p>
          <p>
            {BOOKING_ENABLED
              ? locale === "th"
                ? "จองตรงปลอดภัยด้วย Stripe • ยืนยันห้องพักอัตโนมัติ"
                : "Direct Booking Powered by Stripe • Instant Confirmation"
              : locale === "th"
                ? "สอบถามห้องว่างและราคาทาง Facebook หรือโทร 098-919-8239"
                : "Ask about availability and rates on Facebook or by phone"}
          </p>
        </div>
      </div>
    </footer>
  );
}
