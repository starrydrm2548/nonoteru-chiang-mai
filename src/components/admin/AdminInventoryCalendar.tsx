"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lock, Unlock } from "lucide-react";
import { formatTHB } from "@/lib/pricing";
import { Booking, Branch, RoomType, Unit, UserRole } from "@/types/database";
import { localYmd } from "@/lib/dates";

export interface BlockedDateItem {
  id: string;
  unit_id: string;
  start_date: string;
  end_date: string;
  source: string;
  booking_id: string | null;
  reason?: string | null;
}

interface AdminInventoryCalendarProps {
  branches: Branch[];
  roomTypes: RoomType[];
  units: Unit[];
  blockedDates: BlockedDateItem[];
  bookings: Booking[];
  currentRole: UserRole;
  onSelectEmptyCell: (unitId: string, dateIso: string) => void;
  onRemoveManualBlock: (blockId: string) => void;
}

const SOURCE_COLORS: Record<
  string,
  { bg: string; label: string; text: string }
> = {
  direct_web: {
    bg: "bg-[#1E4D3B]",
    text: "text-white",
    label: "เว็บตรง (Direct Web)",
  },
  walk_in: {
    bg: "bg-teal-700",
    text: "text-white",
    label: "Walk-in / LINE / WhatsApp",
  },
  line: {
    bg: "bg-teal-700",
    text: "text-white",
    label: "LINE",
  },
  whatsapp: {
    bg: "bg-teal-700",
    text: "text-white",
    label: "WhatsApp",
  },
  booking_com: {
    bg: "bg-[#003580]",
    text: "text-white",
    label: "Booking.com",
  },
  agoda: {
    bg: "bg-purple-700",
    text: "text-white",
    label: "Agoda",
  },
  manual_block: {
    bg: "bg-slate-600",
    text: "text-white",
    label: "ปิดห้อง (Blocked)",
  },
};

export function AdminInventoryCalendar({
  branches,
  roomTypes,
  units,
  blockedDates,
  bookings,
  currentRole,
  onSelectEmptyCell,
  onRemoveManualBlock,
}: AdminInventoryCalendarProps) {
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [startOffsetDays, setStartOffsetDays] = useState(0);
  const [selectedBlock, setSelectedBlock] = useState<BlockedDateItem | null>(
    null
  );
  const selectedBooking = selectedBlock?.booking_id
    ? bookings.find((b) => b.id === selectedBlock.booking_id) ?? null
    : null;

  const days = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + startOffsetDays);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = localYmd(d);
      return {
        iso,
        dayNum: d.getDate(),
        weekday: d.toLocaleDateString("th-TH", { weekday: "short" }),
        month: d.toLocaleDateString("th-TH", { month: "short" }),
      };
    });
  }, [startOffsetDays]);

  const filteredUnits = useMemo(() => {
    return units.filter((u) => {
      if (branchFilter === "all") return true;
      const rt = roomTypes.find((r) => r.id === u.room_type_id);
      return rt?.branch_id === branchFilter;
    });
  }, [units, roomTypes, branchFilter]);

  const findBlockForDay = (unitId: string, dayIso: string) => {
    return blockedDates.find(
      (b) =>
        b.unit_id === unitId && dayIso >= b.start_date && dayIso < b.end_date
    );
  };

  return (
    <div className="space-y-4">
      {/* Controls & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE8E2] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBranchFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              branchFilter === "all"
                ? "bg-[#1E4D3B] text-white"
                : "bg-[#F4F9F6] text-[#3B4A43]"
            }`}
          >
            ทุกสาขา
          </button>
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBranchFilter(b.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                branchFilter === b.id
                  ? b.slug === "kamphaeng-din"
                    ? "bg-[#6B705C] text-white"
                    : "bg-[#1E4D3B] text-white"
                  : "bg-[#F4F9F6] text-[#3B4A43]"
              }`}
            >
              {b.name_th}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStartOffsetDays((d) => d - 7)}
            className="rounded-xl border border-[#DCE8E2] p-1.5 hover:bg-[#F4F9F6]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setStartOffsetDays(0)}
            className="rounded-xl border border-[#DCE8E2] px-3 py-1.5 text-xs font-semibold text-[#1E4D3B] hover:bg-[#F4F9F6]"
          >
            วันนี้
          </button>
          <button
            type="button"
            onClick={() => setStartOffsetDays((d) => d + 7)}
            className="rounded-xl border border-[#DCE8E2] p-1.5 hover:bg-[#F4F9F6]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        {[
          { key: "direct_web", label: "เว็บตรง" },
          { key: "walk_in", label: "Walk-in / LINE / WhatsApp" },
          { key: "booking_com", label: "Booking.com" },
          { key: "agoda", label: "Agoda" },
          { key: "manual_block", label: "ปิดห้อง (Manual Block)" },
        ].map((item) => (
          <div key={item.key} className="flex items-center gap-1.5">
            <span
              className={`h-3 w-3 rounded ${SOURCE_COLORS[item.key].bg}`}
            />
            <span className="text-[#4C5F56]">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Calendar Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#DCE8E2] bg-white shadow-card">
        <table className="w-full min-w-[900px] border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#EEF4F1] bg-[#F4F9F6]">
              <th className="sticky left-0 z-10 w-48 bg-[#F4F9F6] px-4 py-3 text-left font-bold text-[#143327]">
                ห้อง / เตียง (Unit)
              </th>
              {days.map((d) => (
                <th
                  key={d.iso}
                  className="border-l border-[#EEF4F1] px-2 py-2 text-center font-medium text-[#3B4A43]"
                >
                  <div className="text-[10px] opacity-70">{d.weekday}</div>
                  <div className="text-sm font-bold text-[#143327]">
                    {d.dayNum}
                  </div>
                  <div className="text-[10px] opacity-70">{d.month}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF4F1]">
            {filteredUnits.map((unit) => {
              const room = roomTypes.find((r) => r.id === unit.room_type_id);
              const branch = branches.find((b) => b.id === room?.branch_id);
              return (
                <tr key={unit.id} className="hover:bg-[#F9FAF9]">
                  <td className="sticky left-0 z-10 border-r border-[#EEF4F1] bg-white px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#143327]">
                          {unit.unit_name}
                        </p>
                        <p className="text-[10px] text-[#5B7066]">
                          {branch?.slug === "klong-mae-kha"
                            ? "คลองแม่ข่า"
                            : "กำแพงดิน"}{" "}
                          · {room?.name_en}
                        </p>
                      </div>
                      {!unit.is_active && (
                        <Lock className="h-3.5 w-3.5 text-red-500" />
                      )}
                    </div>
                  </td>

                  {days.map((d) => {
                    const block = findBlockForDay(unit.id, d.iso);
                    if (!block) {
                      return (
                        <td
                          key={d.iso}
                          onClick={() => onSelectEmptyCell(unit.id, d.iso)}
                          title={`คลิกเพื่อสร้างการจอง ${unit.unit_name} วันที่ ${d.iso}`}
                          className="cursor-pointer border-l border-[#EEF4F1] p-1 text-center transition hover:bg-[#E8F3EE]"
                        >
                          <span className="text-[10px] text-[#9EB3A8]">ว่าง</span>
                        </td>
                      );
                    }

                    const color =
                      SOURCE_COLORS[block.source] || SOURCE_COLORS.manual_block;
                    return (
                      <td
                        key={d.iso}
                        onClick={() => setSelectedBlock(block)}
                        title={block.reason || block.source}
                        className="cursor-pointer border-l border-[#EEF4F1] p-1"
                      >
                        <div
                          className={`flex h-8 items-center justify-center rounded-md px-1 text-[10px] font-semibold ${color.bg} ${color.text}`}
                        >
                          <span className="truncate">
                            {block.source === "booking_com"
                              ? "BDC"
                              : block.source === "agoda"
                                ? "AGD"
                                : block.source === "manual_block"
                                  ? "ปิด"
                                  : "จอง"}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Block Detail Bar */}
      {selectedBlock && (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#CBE0D5] bg-[#F4F9F6] p-4 text-xs">
          {selectedBooking ? (
            <BookingDetail booking={selectedBooking} />
          ) : (
          <div>
            <span className="font-bold text-[#143327]">
              รายละเอียดบล็อกวันว่าง:
            </span>{" "}
            <span>
              {selectedBlock.start_date} → {selectedBlock.end_date} (
              {selectedBlock.source})
            </span>
            {selectedBlock.reason && (
              <span className="ml-2 text-[#4C5F56]">
                — {selectedBlock.reason}
              </span>
            )}
          </div>
          )}
          <div className="flex items-center gap-2">
            {selectedBlock.source === "manual_block" &&
              (currentRole === "owner" || currentRole === "admin") && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveManualBlock(selectedBlock.id);
                    setSelectedBlock(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 font-semibold text-white"
                >
                  <Unlock className="h-3 w-3" />
                  <span>ปลดล็อกวันที่</span>
                </button>
              )}
            <button
              type="button"
              onClick={() => setSelectedBlock(null)}
              className="rounded-full border border-[#DCE8E2] bg-white px-3 py-1 font-semibold"
            >
              ปิด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const PAYMENT_LABELS: Record<string, string> = {
  paid: "จ่ายครบแล้ว",
  deposit_paid: "จ่ายมัดจำแล้ว",
  pending: "รอชำระ",
  refunded: "คืนเงินแล้ว",
  cancelled: "ยกเลิก",
};

const SOURCE_LABELS: Record<string, string> = {
  direct_web: "จองผ่านเว็บ",
  walk_in: "Walk-in",
  line: "LINE",
  whatsapp: "WhatsApp",
  phone: "โทรศัพท์",
  booking_com: "Booking.com",
  agoda: "Agoda",
};

/** Guest details staff need to contact the customer about a booking. */
function BookingDetail({ booking }: { booking: Booking }) {
  const total = Number(booking.total_price);
  const paid = Number(booking.amount_paid);
  const balance = Math.max(total - paid, 0);
  const phoneDigits = (booking.guest_phone || "").replace(/[^\d+]/g, "");
  // wa.me needs the international number without "+"; Thai 0xx -> 66xx
  const waNumber = phoneDigits.replace(/^\+/, "").replace(/^0/, "66");

  const rows: Array<[string, React.ReactNode]> = [
    ["รหัสการจอง", booking.booking_ref],
    ["ชื่อลูกค้า", booking.guest_name],
    [
      "เบอร์โทร",
      booking.guest_phone ? (
        <span className="flex flex-wrap items-center gap-2">
          <a href={`tel:${phoneDigits}`} className="font-semibold text-[#1E4D3B] underline">
            {booking.guest_phone}
          </a>
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-2 py-0.5 text-[11px] font-semibold text-white"
            >
              WhatsApp
            </a>
          )}
        </span>
      ) : (
        "-"
      ),
    ],
    [
      "อีเมล",
      booking.guest_email ? (
        <a href={`mailto:${booking.guest_email}`} className="font-semibold text-[#1E4D3B] underline">
          {booking.guest_email}
        </a>
      ) : (
        "-"
      ),
    ],
    ["จำนวนผู้เข้าพัก", `${booking.guests_count} คน`],
    ["วันเข้าพัก", `${booking.check_in} → ${booking.check_out}`],
    ["ช่องทาง", SOURCE_LABELS[booking.source] || booking.source],
    [
      "การชำระเงิน",
      `${PAYMENT_LABELS[booking.payment_status] || booking.payment_status} · จ่ายแล้ว ${formatTHB(paid)} จาก ${formatTHB(total)}`,
    ],
    [
      "ยอดค้างชำระ",
      <span key="bal" className={balance > 0 ? "font-bold text-amber-700" : ""}>
        {formatTHB(balance)}
      </span>,
    ],
    ["หมายเหตุจากลูกค้า", booking.notes || "-"],
  ];

  return (
    <div className="min-w-[260px] flex-1">
      <p className="mb-2 text-sm font-bold text-[#143327]">รายละเอียดการจอง</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {rows.map(([label, value]) => (
          <React.Fragment key={label}>
            <dt className="text-[#5B7066]">{label}</dt>
            <dd className="text-[#1C2823]">{value}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}
