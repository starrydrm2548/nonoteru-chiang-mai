"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Lock,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { MOCK_BRANCHES } from "@/data/mockData";
import { BranchSlug } from "@/types/database";
import { localYmd } from "@/lib/dates";

interface QuickBookingBarProps {
  preselectedBranch?: BranchSlug;
}

function getDefaultDates() {
  const today = new Date();
  const checkIn = new Date(today);
  checkIn.setDate(today.getDate() + 1);
  const checkOut = new Date(today);
  checkOut.setDate(today.getDate() + 3);

  const fmt = localYmd;
  return {
    todayStr: fmt(today),
    defaultIn: fmt(checkIn),
    defaultOut: fmt(checkOut),
  };
}

export function QuickBookingBar({ preselectedBranch }: QuickBookingBarProps) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { todayStr, defaultIn, defaultOut } = getDefaultDates();

  const [selectedBranch, setSelectedBranch] = useState<BranchSlug | "">(
    preselectedBranch ?? ""
  );
  const [checkIn, setCheckIn] = useState(defaultIn);
  const [checkOut, setCheckOut] = useState(defaultOut);
  const [guests, setGuests] = useState(2);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isBranchSelected = selectedBranch !== "";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBranchSelected) {
      setErrorMsg(t.quickBook.selectBranchFirstError);
      return;
    }
    setErrorMsg(null);
    const params = new URLSearchParams({
      branch: selectedBranch,
      checkIn,
      checkOut,
      guests: String(guests),
    });
    router.push(`/book?${params.toString()}`);
  };

  return (
    <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8 relative z-20">
      <div className="rounded-3xl border border-[#D4E7DE] bg-white p-5 shadow-soft sm:p-7">
        {/* Header Row */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F3EE] text-[#1E4D3B]">
              <Search className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#143327] sm:text-lg">
                {t.quickBook.title}
              </h2>
              <p className="text-xs text-[#546A60]">
                {t.quickBook.branchRequiredHint}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isBranchSelected
                ? "bg-[#E8F3EE] text-[#1E4D3B]"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {isBranchSelected ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <MapPin className="h-3.5 w-3.5" />
            )}
            <span>{t.quickBook.step1Badge}</span>
          </span>
        </div>

        {/* Step 1: Mandatory Branch Picker Pills */}
        <div className="mb-5">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#1E4D3B]">
            1. {t.quickBook.selectBranchLabel} *
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MOCK_BRANCHES.map((branch) => {
              const active = selectedBranch === branch.slug;
              const isKmk = branch.slug === "klong-mae-kha";
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(branch.slug);
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                    active
                      ? isKmk
                        ? "border-[#1E4D3B] bg-[#EEF5F2] ring-2 ring-[#1E4D3B]/15"
                        : "border-[#6B705C] bg-[#F3EFE9] ring-2 ring-[#6B705C]/15"
                      : "border-[#E5EDE9] bg-[#F9FAF9] hover:border-[#B1D1C3]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full ${
                        isKmk ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-bold text-[#1C2823]">
                        {locale === "th" ? branch.name_th : branch.name_en}
                      </p>
                      <p className="text-xs text-[#5B7066]">
                        {isKmk
                          ? t.home.branchOneRoomSummary
                          : t.home.branchTwoRoomSummary}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      active
                        ? isKmk
                          ? "bg-[#1E4D3B] text-white"
                          : "bg-[#6B705C] text-white"
                        : "bg-white text-[#5B7066] border border-[#DCE8E2]"
                    }`}
                  >
                    {active
                      ? locale === "th"
                        ? "เลือกแล้ว"
                        : "Selected"
                      : locale === "th"
                        ? "เลือกสาขา"
                        : "Select"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Date & Guest Inputs (Locked until branch is selected) */}
        <form
          onSubmit={handleSearch}
          className={`grid grid-cols-1 gap-3 rounded-2xl border p-3 transition-opacity sm:grid-cols-12 sm:items-end ${
            isBranchSelected
              ? "border-[#DCE8E2] bg-[#F9FAF9]"
              : "border-dashed border-[#D4E7DE] bg-[#F9FAF9]/60 opacity-70"
          }`}
        >
          {/* Check-in */}
          <div className="sm:col-span-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
              <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
              <span>{t.quickBook.checkIn}</span>
              {!isBranchSelected && <Lock className="h-3 w-3 text-amber-600" />}
            </label>
            <input
              type="date"
              min={todayStr}
              value={checkIn}
              disabled={!isBranchSelected}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (nextIn >= checkOut) {
                  const d = new Date(nextIn);
                  d.setDate(d.getDate() + 1);
                  setCheckOut(d.toISOString().split("T")[0]);
                }
              }}
              className="w-full rounded-xl border border-[#DCE8E2] bg-white px-3.5 py-2.5 text-sm text-[#1C2823] focus:border-[#1E4D3B] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>

          {/* Check-out */}
          <div className="sm:col-span-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
              <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
              <span>{t.quickBook.checkOut}</span>
              {!isBranchSelected && <Lock className="h-3 w-3 text-amber-600" />}
            </label>
            <input
              type="date"
              min={(() => {
                if (!checkIn) return undefined;
                const d = new Date(checkIn);
                d.setDate(d.getDate() + 1);
                return d.toISOString().split("T")[0];
              })()}
              value={checkOut}
              disabled={!isBranchSelected}
              onChange={(e) => {
                const nextOut = e.target.value;
                if (nextOut <= checkIn) {
                  const d = new Date(checkIn);
                  d.setDate(d.getDate() + 1);
                  setCheckOut(d.toISOString().split("T")[0]);
                } else {
                  setCheckOut(nextOut);
                }
              }}
              className="w-full rounded-xl border border-[#DCE8E2] bg-white px-3.5 py-2.5 text-sm text-[#1C2823] focus:border-[#1E4D3B] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>

          {/* Guests */}
          <div className="sm:col-span-2">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
              <Users className="h-3.5 w-3.5 text-[#1E4D3B]" />
              <span>{t.quickBook.guests}</span>
            </label>
            <select
              value={guests}
              disabled={!isBranchSelected}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DCE8E2] bg-white px-3 py-2.5 text-sm text-[#1C2823] focus:border-[#1E4D3B] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num}>
                  {num} {t.quickBook.guestUnit}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                !isBranchSelected
                  ? "cursor-not-allowed bg-[#9BB5A9]"
                  : selectedBranch === "kamphaeng-din"
                    ? "bg-[#6B705C] hover:bg-[#525645]"
                    : "bg-[#1E4D3B] hover:bg-[#143327]"
              }`}
            >
              <Search className="h-4 w-4" />
              <span className="truncate">{t.quickBook.searchBtn}</span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </section>
  );
}
