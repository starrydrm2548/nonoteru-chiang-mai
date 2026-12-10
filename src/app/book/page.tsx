"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  BedDouble,
  Calendar,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BranchBadge } from "@/components/BranchBadge";
import {
  MOCK_BRANCHES,
  MOCK_ROOM_TYPES,
  MOCK_SEASONAL_RATES,
} from "@/data/mockData";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { calculateStayPrice, formatTHB, PriceBreakdown } from "@/lib/pricing";
import { Branch, BranchSlug, RoomType } from "@/types/database";

interface AvailabilityRoomItem {
  roomType: RoomType;
  availableCount: number;
  pricing: PriceBreakdown;
}

function BookingPageContent() {
  const searchParams = useSearchParams();
  const { locale } = useLanguage();

  const initialBranch =
    (searchParams.get("branch") as BranchSlug) || "klong-mae-kha";
  const initialRoomSlug = searchParams.get("room") || "";
  const cancelledFlag = searchParams.get("cancelled") === "1";

  const today = new Date();
  const defaultIn = new Date(today.getTime() + 86400000)
    .toISOString()
    .split("T")[0];
  const defaultOut = new Date(today.getTime() + 86400000 * 4)
    .toISOString()
    .split("T")[0];

  const [selectedBranchSlug, setSelectedBranchSlug] = useState<BranchSlug>(
    initialBranch === "kamphaeng-din" ? "kamphaeng-din" : "klong-mae-kha"
  );
  const [checkIn, setCheckIn] = useState(
    searchParams.get("checkIn") || defaultIn
  );
  const [checkOut, setCheckOut] = useState(
    searchParams.get("checkOut") || defaultOut
  );
  const [guestsCount, setGuestsCount] = useState(
    Math.max(1, Number(searchParams.get("guests") || 2))
  );
  const [paymentOption, setPaymentOption] = useState<"full" | "deposit">(
    "full"
  );

  const [branchInfo, setBranchInfo] = useState<Branch>(
    () =>
      MOCK_BRANCHES.find((b) => b.slug === selectedBranchSlug) ||
      MOCK_BRANCHES[0]
  );
  const [availRooms, setAvailRooms] = useState<AvailabilityRoomItem[]>(() =>
    MOCK_ROOM_TYPES.filter((r) => r.branch_id === branchInfo.id).map((room) => ({
      roomType: room,
      availableCount: room.available_units_count ?? 2,
      pricing: calculateStayPrice({
        roomType: room,
        checkIn,
        checkOut,
        guestsCount: Math.min(guestsCount, room.max_guests),
        seasonalRates: MOCK_SEASONAL_RATES,
        depositPercent: 100,
      }),
    }))
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string>(() => {
    const matched = MOCK_ROOM_TYPES.find(
      (r) => r.slug === initialRoomSlug && r.branch_id === branchInfo.id
    );
    return matched ? matched.id : availRooms[0]?.roomType.id || "";
  });

  const [loadingAvail, setLoadingAvail] = useState(false);
  const [usingLiveDb, setUsingLiveDb] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [branchConfirmed, setBranchConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    cancelledFlag
      ? locale === "th"
        ? "การชำระเงินถูกยกเลิก คุณสามารถตรวจสอบข้อมูลและทำรายการใหม่ได้"
        : "Payment was cancelled. You may review details and try again."
      : null
  );

  const depositPercent = paymentOption === "deposit" ? 50 : 100;

  useEffect(() => {
    let active = true;
    if (!checkIn || !checkOut || checkOut <= checkIn) return;

    async function fetchAvailability() {
      setLoadingAvail(true);
      try {
        const qs = new URLSearchParams({
          branch: selectedBranchSlug,
          checkIn,
          checkOut,
          guests: String(guestsCount),
          depositPercent: String(depositPercent),
        });
        const res = await fetch(`/api/availability?${qs.toString()}`);
        if (!res.ok) return;
        const json = await res.json();
        if (!active) return;

        setBranchInfo(json.branch);
        setUsingLiveDb(Boolean(json.usingLiveDb));
        const rooms: AvailabilityRoomItem[] = json.rooms || [];
        setAvailRooms(rooms);

        if (rooms.length > 0) {
          setSelectedRoomId((prevId) => {
            const exists = rooms.some((r) => r.roomType.id === prevId);
            if (exists) return prevId;
            const bySlug = rooms.find(
              (r) => r.roomType.slug === initialRoomSlug
            );
            return bySlug ? bySlug.roomType.id : rooms[0].roomType.id;
          });
        }
      } catch {
        // Fallback already populated
      } finally {
        if (active) setLoadingAvail(false);
      }
    }

    fetchAvailability();
    return () => {
      active = false;
    };
  }, [selectedBranchSlug, checkIn, checkOut, guestsCount, depositPercent, initialRoomSlug]);

  const activeItem = useMemo(
    () =>
      availRooms.find((r) => r.roomType.id === selectedRoomId) || availRooms[0],
    [availRooms, selectedRoomId]
  );

  const activeRoom = activeItem?.roomType;
  const pricing = activeItem?.pricing;
  const isKmk = selectedBranchSlug === "klong-mae-kha";

  const handleCheckout = async () => {
    setErrorMessage(null);
    if (!activeRoom || !pricing || pricing.nights <= 0) {
      setErrorMessage(
        locale === "th"
          ? "กรุณาเลือกวันเข้าพักที่ถูกต้อง"
          : "Please select valid check-in and check-out dates."
      );
      return;
    }
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setErrorMessage(
        locale === "th"
          ? "กรุณากรอกชื่อ อีเมล และเบอร์โทรศัพท์ให้ครบถ้วน"
          : "Please fill in your full name, email, and phone number."
      );
      return;
    }
    if (!branchConfirmed) {
      setErrorMessage(
        locale === "th"
          ? "กรุณาติ๊กยืนยันชื่อสาขาที่เลือกก่อนดำเนินการชำระเงิน"
          : "Please confirm your selected branch before proceeding."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchSlug: selectedBranchSlug,
          roomTypeId: activeRoom.id,
          checkIn,
          checkOut,
          guestsCount: Math.min(guestsCount, activeRoom.max_guests),
          guestName,
          guestEmail,
          guestPhone,
          paymentMode: paymentOption,
          depositPercent,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(json.error || "Checkout failed.");
        return;
      }
      if (json.url) {
        window.location.href = json.url;
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to connect to Stripe."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Mandatory Branch Confirmation Alert Box */}
      <div
        className={`mb-8 rounded-3xl border-2 p-5 sm:p-6 ${
          isKmk
            ? "border-[#1E4D3B] bg-[#EEF5F2]"
            : "border-[#6B705C] bg-[#F3EFE9]"
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${
                isKmk ? "bg-[#1E4D3B]" : "bg-[#6B705C]"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1C2823]">
                  {locale === "th"
                    ? "กรุณาตรวจสอบสาขาก่อนชำระเงิน"
                    : "VERIFY YOUR SELECTED BRANCH BEFORE PAYMENT"}
                </span>
                <BranchBadge branchSlug={selectedBranchSlug} size="sm" />
                {!usingLiveDb && (
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#5B7066]">
                    Preview Mode
                  </span>
                )}
              </div>
              <h1 className="mt-1.5 font-serif text-xl font-bold text-[#143327] sm:text-2xl">
                {locale === "th" ? branchInfo.name_th : branchInfo.name_en}
              </h1>
              <p className="mt-1 text-xs text-[#4C5F56] sm:text-sm">
                {locale === "th"
                  ? branchInfo.address_th
                  : branchInfo.address_en}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-white p-3 shadow-sm">
            <BrandLogo variant={selectedBranchSlug} />
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Form Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Switch Branch / Dates / Room */}
          <div className="rounded-3xl border border-[#DCE8E2] bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#143327]">
                {locale === "th"
                  ? "1. เลือกสาขา วันที่ และห้องพัก"
                  : "1. Branch, Dates & Room"}
              </h2>
              {loadingAvail && (
                <Loader2 className="h-4 w-4 animate-spin text-[#1E4D3B]" />
              )}
            </div>

            {/* Branch Switcher */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MOCK_BRANCHES.map((branch) => {
                const selected = branch.slug === selectedBranchSlug;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      setSelectedBranchSlug(branch.slug);
                      setBranchConfirmed(false);
                    }}
                    className={`rounded-2xl border-2 p-3.5 text-left transition ${
                      selected
                        ? branch.slug === "klong-mae-kha"
                          ? "border-[#1E4D3B] bg-[#EEF5F2]"
                          : "border-[#6B705C] bg-[#F3EFE9]"
                        : "border-[#E5EDE9] bg-[#F9FAF9]"
                    }`}
                  >
                    <BranchBadge branchSlug={branch.slug} size="sm" />
                    <p className="mt-2 text-sm font-bold text-[#1C2823]">
                      {locale === "th" ? branch.name_th : branch.name_en}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Dates & Guests */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
                  <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  <span>{locale === "th" ? "เช็กอิน" : "Check-in"}</span>
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={checkIn}
                  onChange={(e) => {
                    const nextIn = e.target.value;
                    setCheckIn(nextIn);
                    if (nextIn >= checkOut) {
                      const d = new Date(nextIn);
                      d.setDate(d.getDate() + 1);
                      setCheckOut(d.toISOString().split("T")[0]);
                    }
                  }}
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
                  <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  <span>{locale === "th" ? "เช็กเอาต์" : "Check-out"}</span>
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
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#3B4A43]">
                  <Users className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  <span>{locale === "th" ? "ผู้เข้าพัก" : "Guests"}</span>
                </label>
                <select
                  value={
                    activeRoom
                      ? Math.min(guestsCount, activeRoom.max_guests)
                      : guestsCount
                  }
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                >
                  {Array.from(
                    { length: activeRoom?.max_guests || 5 },
                    (_, idx) => idx + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} {locale === "th" ? "ท่าน" : "Guest(s)"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Room List */}
            <div className="mt-5 space-y-3">
              {availRooms.map(({ roomType, availableCount, pricing: roomPricing }) => {
                const selected = roomType.id === activeRoom?.id;
                const soldOut = availableCount <= 0;
                return (
                  <button
                    key={roomType.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSelectedRoomId(roomType.id);
                      setGuestsCount((prev) =>
                        Math.min(prev, roomType.max_guests)
                      );
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                      soldOut
                        ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-50"
                        : selected
                          ? "border-[#1E4D3B] bg-[#F4F9F6] ring-1 ring-[#1E4D3B]"
                          : "border-[#E5EDE9] bg-white hover:border-[#B1D1C3]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#1C2823]">
                          {locale === "th" ? roomType.name_th : roomType.name_en}
                        </span>
                        {roomType.is_lower_bunk_only && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-[#143327]">
                            <BedDouble className="h-3 w-3" />
                            {locale === "th"
                              ? "เตียงล่างทั้งหมด"
                              : "Lower Bunk Only"}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#5B7066]">
                        {soldOut
                          ? locale === "th"
                            ? "เต็มในช่วงวันที่เลือก"
                            : "Sold out for selected dates"
                          : locale === "th"
                            ? `ว่าง ${availableCount} ห้อง/เตียง · สูงสุด ${roomType.max_guests} ท่าน`
                            : `${availableCount} unit(s) left · Max ${roomType.max_guests} guest(s)`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-[#1E4D3B]">
                        {formatTHB(roomPricing.totalPrice)}
                      </p>
                      <p className="text-[11px] text-[#5B7066]">
                        {roomPricing.nights}{" "}
                        {locale === "th" ? "คืน" : "night(s)"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Guest Details */}
          <div className="rounded-3xl border border-[#DCE8E2] bg-white p-6 shadow-card">
            <h2 className="font-serif text-xl font-bold text-[#143327]">
              {locale === "th" ? "2. ข้อมูลผู้เข้าพัก" : "2. Guest Details"}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                  {locale === "th" ? "ชื่อ-นามสกุล *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Somchai Jaidee"
                  className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                  {locale === "th" ? "อีเมล (รับใบยืนยัน) *" : "Email *"}
                </label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                  {locale === "th" ? "เบอร์โทรศัพท์ *" : "Phone Number *"}
                </label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+66 81 234 5678"
                  className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                  {locale === "th"
                    ? "หมายเหตุเพิ่มเติม (เช่น เวลาถึงโดยประมาณ)"
                    : "Special Requests / Estimated Arrival"}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    locale === "th"
                      ? "ระบุเวลาเช็กอินโดยประมาณหรือคำขอเพิ่มเติม..."
                      : "Estimated check-in time or special requests..."
                  }
                  className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Price Summary Column */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#CBE0D5] bg-white p-6 shadow-soft">
            <div className="border-b border-[#EEF4F1] pb-4">
              <BranchBadge branchSlug={selectedBranchSlug} size="sm" />
              <h3 className="mt-2 font-serif text-lg font-bold text-[#143327]">
                {activeRoom
                  ? locale === "th"
                    ? activeRoom.name_th
                    : activeRoom.name_en
                  : "-"}
              </h3>
              {pricing?.hasSeasonalRate && (
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  <Sparkles className="h-3 w-3" />
                  {locale === "th"
                    ? "รวมเรตราคาช่วงเทศกาล/High Season"
                    : "Includes seasonal / peak rate"}
                </span>
              )}
            </div>

            {/* Payment Option: Full vs 50% Deposit */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-[#3B4A43]">
                {locale === "th" ? "รูปแบบการชำระเงิน" : "Payment Option"}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentOption("full")}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    paymentOption === "full"
                      ? "border-[#1E4D3B] bg-[#E8F3EE] text-[#1E4D3B]"
                      : "border-[#DCE8E2] text-[#4C5F56]"
                  }`}
                >
                  {locale === "th" ? "จ่ายเต็มจำนวน (100%)" : "Full Payment (100%)"}
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentOption("deposit")}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    paymentOption === "deposit"
                      ? "border-[#1E4D3B] bg-[#E8F3EE] text-[#1E4D3B]"
                      : "border-[#DCE8E2] text-[#4C5F56]"
                  }`}
                >
                  {locale === "th" ? "จ่ายค่ามัดจำ (50%)" : "50% Deposit"}
                </button>
              </div>
            </div>

            {pricing && (
              <div className="mt-5 space-y-2.5 border-t border-[#EEF4F1] pt-4 text-sm">
                <div className="flex justify-between text-[#4C5F56]">
                  <span>
                    {locale === "th"
                      ? `ค่าห้องพัก (${pricing.nights} คืน)`
                      : `Room subtotal (${pricing.nights} nights)`}
                  </span>
                  <span>{formatTHB(pricing.nightlySubtotal)}</span>
                </div>

                {pricing.extraGuestNightsFee > 0 && (
                  <div className="flex justify-between text-[#4C5F56]">
                    <span>
                      {locale === "th"
                        ? "ค่าผู้เข้าพักเพิ่มเติม"
                        : "Extra guest fee"}
                    </span>
                    <span>+{formatTHB(pricing.extraGuestNightsFee)}</span>
                  </div>
                )}

                {pricing.discountTotal > 0 && (
                  <div className="flex justify-between font-medium text-[#1E4D3B]">
                    <span>
                      {locale === "th"
                        ? `ส่วนลดเข้าพักหลายคืน (${pricing.discountPercent}%)`
                        : `Multi-night discount (${pricing.discountPercent}%)`}
                    </span>
                    <span>-{formatTHB(pricing.discountTotal)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-[#EEF4F1] pt-3 text-base font-bold text-[#143327]">
                  <span>{locale === "th" ? "ยอดรวมสุทธิ" : "Total Stay"}</span>
                  <span>{formatTHB(pricing.totalPrice)}</span>
                </div>

                <div className="flex justify-between rounded-xl bg-[#F4F9F6] px-3 py-2 text-sm font-bold text-[#1E4D3B]">
                  <span>
                    {locale === "th"
                      ? `ยอดชำระตอนนี้ (${pricing.depositPercent}%)`
                      : `Due Now (${pricing.depositPercent}%)`}
                  </span>
                  <span>{formatTHB(pricing.depositAmount)}</span>
                </div>

                {pricing.remainingBalance > 0 && (
                  <div className="flex justify-between px-1 text-xs text-[#8C6D46]">
                    <span>
                      {locale === "th"
                        ? "ยอดค้างชำระ ณ วันเช็กอิน"
                        : "Balance due at check-in"}
                    </span>
                    <span>{formatTHB(pricing.remainingBalance)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Branch Confirmation Checkbox */}
            <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[#D4E7DE] bg-[#F9FAF9] p-3 text-xs text-[#3B4A43]">
              <input
                type="checkbox"
                checked={branchConfirmed}
                onChange={(e) => setBranchConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#1E4D3B]"
              />
              <span>
                {locale === "th"
                  ? `ฉันยืนยันว่าต้องการเข้าพักที่ "${branchInfo.name_th}" จริงๆ`
                  : `I confirm that I am booking "${branchInfo.name_en}".`}
              </span>
            </label>

            <button
              type="button"
              disabled={
                submitting ||
                !branchConfirmed ||
                !activeItem ||
                activeItem.availableCount <= 0 ||
                !pricing ||
                pricing.nights <= 0
              }
              onClick={handleCheckout}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isKmk
                  ? "bg-[#1E4D3B] hover:bg-[#143327]"
                  : "bg-[#6B705C] hover:bg-[#525645]"
              }`}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? locale === "th"
                    ? "กำลังเชื่อมต่อ Stripe..."
                    : "Redirecting to Stripe..."
                  : locale === "th"
                    ? "ชำระเงินด้วยบัตร / Apple Pay (Stripe)"
                    : "Pay with Card / Apple Pay (Stripe)"}
              </span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#5B7066]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1E4D3B]" />
              <span>Visa · Mastercard · Amex · Apple Pay</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E4D3B]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <BookingPageContent />
    </Suspense>
  );
}
