"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Home,
  Loader2,
  MapPin,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BranchBadge } from "@/components/BranchBadge";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatTHB } from "@/lib/pricing";
import { BranchSlug } from "@/types/database";

interface LookupBooking {
  booking_ref: string;
  payment_status: string;
  check_in: string;
  check_out: string;
  guests_count?: number;
  total_price: number;
  amount_paid: number;
  deposit_percent: number;
  guest_name: string;
  branch_slug: BranchSlug;
  branch_name_th: string;
  branch_name_en: string;
  branch_address_th?: string;
  branch_address_en?: string;
  branch_map_url: string;
  room_name_th: string;
  room_name_en: string;
  unit_name: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const sessionId = searchParams.get("session_id");
  const ref = searchParams.get("ref");

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<LookupBooking | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const qs = new URLSearchParams();
        if (sessionId) qs.set("session_id", sessionId);
        if (ref) qs.set("ref", ref);
        const res = await fetch(`/api/bookings/lookup?${qs.toString()}`);
        if (res.ok) {
          const json = await res.json();
          if (active) setBooking(json.booking);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [sessionId, ref]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1E4D3B]" />
      </div>
    );
  }

  const branchSlug: BranchSlug =
    booking?.branch_slug === "kamphaeng-din"
      ? "kamphaeng-din"
      : "klong-mae-kha";

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-[#CBE0D5] bg-white shadow-soft">
        <div
          className={`p-8 text-white ${
            branchSlug === "kamphaeng-din" ? "bg-[#6B705C]" : "bg-[#1E4D3B]"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <BrandLogo variant={branchSlug} inverted />
            <CheckCircle2 className="h-10 w-10 text-[#D7E8E0]" />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold sm:text-3xl">
            {locale === "th"
              ? "ชำระเงินและยืนยันการจองสำเร็จ!"
              : "Booking Confirmed & Paid!"}
          </h1>
          <p className="mt-1.5 text-sm text-white/90">
            {locale === "th"
              ? "เราได้ส่งอีเมลยืนยันการจองพร้อมลิงก์แผนที่สาขาให้คุณเรียบร้อยแล้ว"
              : "A confirmation email with your branch logo and Google Maps link has been sent."}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {booking ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4F9F6] p-4">
                <div>
                  <p className="text-xs font-semibold text-[#549178]">
                    BOOKING REFERENCE
                  </p>
                  <p className="text-lg font-bold text-[#143327]">
                    {booking.booking_ref}
                  </p>
                </div>
                <BranchBadge branchSlug={branchSlug} />
              </div>

              <div className="divide-y divide-[#EEF4F1] text-sm">
                <div className="flex justify-between py-2.5">
                  <span className="text-[#5B7066]">
                    {locale === "th" ? "สาขาที่เข้าพัก" : "Branch"}
                  </span>
                  <span className="font-semibold text-[#1C2823]">
                    {locale === "th"
                      ? booking.branch_name_th
                      : booking.branch_name_en}
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-[#5B7066]">
                    {locale === "th" ? "ห้องพัก / เตียง" : "Room / Unit"}
                  </span>
                  <span className="font-semibold text-[#1C2823]">
                    {locale === "th"
                      ? booking.room_name_th
                      : booking.room_name_en}{" "}
                    ({booking.unit_name})
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-[#5B7066]">
                    {locale === "th" ? "วันเข้าพัก" : "Stay Dates"}
                  </span>
                  <span className="font-semibold text-[#1C2823]">
                    {booking.check_in} → {booking.check_out}
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-[#5B7066]">
                    {locale === "th" ? "ผู้เข้าพัก" : "Guest"}
                  </span>
                  <span className="font-semibold text-[#1C2823]">
                    {booking.guest_name}
                  </span>
                </div>
                {(() => {
                  const paidAmount = booking.amount_paid || booking.total_price;
                  const remainingBalance = Math.max(
                    0,
                    booking.total_price - paidAmount
                  );
                  const isDeposit =
                    remainingBalance > 0 ||
                    booking.payment_status === "deposit_paid";

                  if (isDeposit) {
                    return (
                      <>
                        <div className="flex justify-between py-2.5">
                          <span className="text-[#5B7066]">
                            {locale === "th" ? "ยอดรวมทั้งหมด" : "Total Stay"}
                          </span>
                          <span className="font-semibold text-[#1C2823]">
                            {formatTHB(booking.total_price)}
                          </span>
                        </div>
                        <div className="flex justify-between py-2.5">
                          <span className="text-[#5B7066]">
                            {locale === "th"
                              ? `ยอดมัดจำที่ชำระแล้ว (${booking.deposit_percent}%)`
                              : `Deposit Paid (${booking.deposit_percent}%)`}
                          </span>
                          <span className="font-bold text-[#1E4D3B]">
                            {formatTHB(paidAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between py-2.5">
                          <span className="text-[#5B7066]">
                            {locale === "th"
                              ? "ยอดค้างชำระ ณ วันเช็กอิน"
                              : "Balance Due at Check-in"}
                          </span>
                          <span className="font-bold text-[#8C6D46]">
                            {formatTHB(remainingBalance)}
                          </span>
                        </div>
                      </>
                    );
                  }

                  return (
                    <div className="flex justify-between py-2.5">
                      <span className="text-[#5B7066]">
                        {locale === "th" ? "ยอดชำระแล้ว" : "Amount Paid"}
                      </span>
                      <span className="font-bold text-[#1E4D3B]">
                        {formatTHB(paidAmount)}
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 pt-2">
                <a
                  href={booking.branch_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#143327]"
                >
                  <MapPin className="h-4 w-4" />
                  <span>
                    {locale === "th" ? "เปิดแผนที่สาขา" : "Open Branch Map"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4E7DE] px-5 py-3 text-sm font-semibold text-[#1E4D3B] hover:bg-[#F4F9F6]"
                >
                  <Home className="h-4 w-4" />
                  <span>{locale === "th" ? "กลับหน้าแรก" : "Home"}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm text-[#4C5F56]">
                {locale === "th"
                  ? "ไม่พบข้อมูลการจองหรือระบบกำลังประมวลผล กรุณาตรวจสอบอีเมลของคุณ"
                  : "Booking details are still syncing or unavailable. Please check your email."}
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex rounded-full bg-[#1E4D3B] px-6 py-2.5 text-sm font-semibold text-white"
              >
                {locale === "th" ? "กลับหน้าแรก" : "Return Home"}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#1E4D3B]" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
