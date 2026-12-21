"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Globe, Menu, X } from "lucide-react";
import { BrandLogo, LogoVariant } from "./BrandLogo";
import { BranchBadge } from "./BranchBadge";
import { BOOKING_ENABLED } from "@/lib/features";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BranchSlug } from "@/types/database";

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeBranch: BranchSlug | null = pathname?.startsWith("/klong-mae-kha")
    ? "klong-mae-kha"
    : pathname?.startsWith("/kamphaeng-din")
      ? "kamphaeng-din"
      : null;

  const logoVariant: LogoVariant = activeBranch ?? "main";
  const otherBranch: BranchSlug =
    activeBranch === "klong-mae-kha" ? "kamphaeng-din" : "klong-mae-kha";

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/klong-mae-kha", label: t.nav.klongMaeKha },
    { href: "/kamphaeng-din", label: t.nav.kamphaengDin },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/facilities", label: t.nav.facilities },
    { href: "/contact", label: t.nav.contact },
  ];

  const bookHref = !BOOKING_ENABLED
    ? "/contact"
    : activeBranch
      ? `/book?branch=${activeBranch}`
      : "/book";
  const bookLabel = BOOKING_ENABLED ? t.nav.bookNow : t.nav.contactUs;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5EDE9] bg-white/95 backdrop-blur-md">
      {/* Quick Branch Switcher Bar (shown on branch pages) */}
      {activeBranch && (
        <div
          className={`w-full px-4 py-2 text-xs text-white transition-colors ${
            activeBranch === "klong-mae-kha" ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
          }`}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="opacity-85">{t.nav.quickSwitchLabel}</span>
              <span className="font-semibold">
                {activeBranch === "klong-mae-kha"
                  ? t.nav.klongMaeKha
                  : t.nav.kamphaengDin}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/${otherBranch}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-medium text-white transition hover:bg-white/25"
              >
                <ArrowLeftRight className="h-3 w-3" />
                <span>
                  {t.nav.switchToOtherBranch}:{" "}
                  {otherBranch === "klong-mae-kha"
                    ? t.nav.klongMaeKha
                    : t.nav.kamphaengDin}
                </span>
              </Link>
              <Link
                href="/"
                className="hidden underline-offset-4 opacity-90 hover:underline sm:inline"
              >
                {t.nav.viewAllBranches}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link
          href={activeBranch ? `/${activeBranch}` : "/"}
          className="flex shrink-0 items-center gap-3 focus:outline-none"
          aria-label="NONOTERU CHIANG MAI"
        >
          <BrandLogo variant={logoVariant} />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${
                  isActive
                    ? "bg-[#E8F3EE] text-[#1E4D3B]"
                    : "text-[#3B4A43] hover:bg-[#F4F9F6] hover:text-[#1E4D3B]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: TH/EN Switcher + Book CTA */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D4E7DE] bg-[#F4F9F6] px-3 py-1.5 text-xs font-semibold text-[#1E4D3B] transition hover:bg-[#E8F3EE]"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5" />
            <span className={locale === "th" ? "underline underline-offset-2" : "opacity-60"}>
              TH
            </span>
            <span className="opacity-40">/</span>
            <span className={locale === "en" ? "underline underline-offset-2" : "opacity-60"}>
              EN
            </span>
          </button>

          <Link
            href={bookHref}
            className={`hidden whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition sm:inline-flex lg:hidden xl:inline-flex ${
              activeBranch === "kamphaeng-din"
                ? "bg-[#6B705C] hover:bg-[#585C4B]"
                : "bg-[#1E4D3B] hover:bg-[#143327]"
            }`}
          >
            {bookLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-[#D4E7DE] p-2 text-[#1E4D3B] lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5EDE9] bg-white px-4 pb-5 pt-3 lg:hidden">
          {activeBranch && (
            <div className="mb-3 flex items-center justify-between rounded-xl bg-[#F9FAF9] p-3">
              <BranchBadge branchSlug={activeBranch} size="sm" />
              <Link
                href={`/${otherBranch}`}
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold text-[#1E4D3B] underline"
              >
                {t.nav.switchToOtherBranch}
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-[#E8F3EE] text-[#1E4D3B]"
                      : "text-[#3B4A43] hover:bg-[#F4F9F6]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <Link
            href={bookHref}
            onClick={() => setMobileOpen(false)}
            className={`mt-4 flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white ${
              activeBranch === "kamphaeng-din"
                ? "bg-[#6B705C]"
                : "bg-[#1E4D3B]"
            }`}
          >
            {bookLabel}
          </Link>
        </div>
      )}
    </header>
  );
}
