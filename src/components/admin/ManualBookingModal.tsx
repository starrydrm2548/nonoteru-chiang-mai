"use client";

import React, { useMemo, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { calculateStayPrice, formatTHB } from "@/lib/pricing";
import { Branch, RoomType, SeasonalRate, Unit, UserRole } from "@/types/database";
import { localYmd } from "@/lib/dates";

interface ManualBookingModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  branches: Branch[];
  roomTypes: RoomType[];
  units: Unit[];
  seasonalRates: SeasonalRate[];
  currentRole: UserRole;
  preselectedUnitId?: string;
  preselectedDate?: string;
}

export function ManualBookingModal({
  open,
  onClose,
  onCreated,
  branches,
  roomTypes,
  units,
  seasonalRates,
  currentRole,
  preselectedUnitId,
  preselectedDate,
}: ManualBookingModalProps) {
  const initialUnit = units.find((u) => u.id === preselectedUnitId) || units[0];
  const initialRoom =
    roomTypes.find((r) => r.id === initialUnit?.room_type_id) || roomTypes[0];

  const defaultCheckIn =
    preselectedDate || localYmd();
  const defaultCheckOutDate = new Date(defaultCheckIn);
  defaultCheckOutDate.setDate(defaultCheckOutDate.getDate() + 1);
  const defaultCheckOut = defaultCheckOutDate.toISOString().split("T")[0];

  const [branchId, setBranchId] = useState(
    initialRoom?.branch_id || branches[0]?.id || ""
  );
  const [unitId, setUnitId] = useState(initialUnit?.id || "");
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guestsCount, setGuestsCount] = useState(1);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [source, setSource] = useState<"walk_in" | "line" | "whatsapp">("walk_in");
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "bank_transfer" | "credit_card_pos"
  >("cash");
  const [paymentStatus, setPaymentStatus] = useState<
    "paid" | "deposit_paid" | "pending"
  >("paid");
  const [customTotal, setCustomTotal] = useState<string>("");
  const [amountPaid, setAmountPaid] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const branchRooms = useMemo(
    () => roomTypes.filter((r) => r.branch_id === branchId),
    [roomTypes, branchId]
  );

  const branchUnits = useMemo(() => {
    const roomIds = new Set(branchRooms.map((r) => r.id));
    return units.filter((u) => roomIds.has(u.room_type_id) && u.is_active);
  }, [branchRooms, units]);

  const selectedUnit = units.find((u) => u.id === unitId) || branchUnits[0];
  const selectedRoom = roomTypes.find(
    (r) => r.id === selectedUnit?.room_type_id
  );

  const calculated = useMemo(() => {
    if (!selectedRoom) return null;
    return calculateStayPrice({
      roomType: selectedRoom,
      checkIn,
      checkOut,
      guestsCount: Math.min(guestsCount, selectedRoom.max_guests),
      seasonalRates,
      depositPercent: 100,
    });
  }, [selectedRoom, checkIn, checkOut, guestsCount, seasonalRates]);

  if (!open) return null;

  const canOverridePrice = currentRole === "owner" || currentRole === "admin";
  const finalTotal =
    canOverridePrice && customTotal !== ""
      ? Number(customTotal)
      : calculated?.totalPrice || 0;
  const finalPaid =
    amountPaid !== ""
      ? Number(amountPaid)
      : paymentStatus === "paid"
        ? finalTotal
        : paymentStatus === "deposit_paid"
          ? Math.round(finalTotal * 0.5)
          : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnit) return;
    setError(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (process.env.NODE_ENV === "development") {
        headers["x-dev-role"] = currentRole;
      }

      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers,
        body: JSON.stringify({
          branchId,
          unitId: selectedUnit.id,
          guestName,
          guestPhone,
          guestEmail,
          guestsCount,
          checkIn,
          checkOut,
          totalPrice: finalTotal,
          amountPaid: finalPaid,
          paymentMethod,
          paymentStatus,
          source,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to create booking");
        return;
      }
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EEF4F1] pb-4">
          <h2 className="font-serif text-xl font-bold text-[#143327]">
            + สร้างการจองใหม่ (Manual Booking)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#5B7066] hover:bg-[#F4F9F6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                สาขา
              </label>
              <select
                value={branchId}
                onChange={(e) => {
                  const nextBranchId = e.target.value;
                  setBranchId(nextBranchId);
                  const firstRoom = roomTypes.find(
                    (r) => r.branch_id === nextBranchId
                  );
                  const firstUnit = units.find(
                    (u) => u.room_type_id === firstRoom?.id
                  );
                  if (firstUnit) setUnitId(firstUnit.id);
                }}
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name_th}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                ห้องพัก / เตียง
              </label>
              <select
                value={selectedUnit?.id || ""}
                onChange={(e) => setUnitId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              >
                {branchUnits.map((u) => {
                  const r = roomTypes.find((rt) => rt.id === u.room_type_id);
                  return (
                    <option key={u.id} value={u.id}>
                      {u.unit_name} ({r?.name_en})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                เช็กอิน
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                เช็กเอาต์
              </label>
              <input
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                จำนวนผู้เข้าพัก
              </label>
              <input
                type="number"
                min={1}
                max={selectedRoom?.max_guests || 5}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                ชื่อผู้เข้าพัก *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="ชื่อ-นามสกุลลูกค้า"
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                เบอร์โทร *
              </label>
              <input
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="08x-xxx-xxxx"
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                ช่องทางการจอง
              </label>
              <select
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as "walk_in" | "line" | "whatsapp")
                }
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              >
                <option value="walk_in">Walk-in</option>
                <option value="line">LINE OA</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                วิธีชำระเงิน
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as "cash" | "bank_transfer" | "credit_card_pos"
                  )
                }
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              >
                <option value="cash">เงินสด (Cash)</option>
                <option value="bank_transfer">โอนเงิน (Transfer)</option>
                <option value="credit_card_pos">บัตรเครดิต (POS)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                สถานะชำระเงิน
              </label>
              <select
                value={paymentStatus}
                onChange={(e) =>
                  setPaymentStatus(
                    e.target.value as "paid" | "deposit_paid" | "pending"
                  )
                }
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              >
                <option value="paid">จ่ายครบแล้ว (Paid)</option>
                <option value="deposit_paid">จ่ายมัดจำ (Deposit)</option>
                <option value="pending">รอชำระ (Pending)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F4F9F6] p-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1E4D3B]">
                ยอดรวมสุทธิ (คำนวณอัตโนมัติ: {formatTHB(calculated?.totalPrice || 0)})
              </label>
              <input
                type="number"
                disabled={!canOverridePrice}
                value={canOverridePrice ? customTotal : String(finalTotal)}
                onChange={(e) => setCustomTotal(e.target.value)}
                placeholder={String(calculated?.totalPrice || 0)}
                className="w-full rounded-xl border border-[#CBE0D5] bg-white px-3 py-2 text-sm disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1E4D3B]">
                ยอดรับชำระแล้ว (บาท)
              </label>
              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                placeholder={String(finalPaid)}
                className="w-full rounded-xl border border-[#CBE0D5] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                อีเมลลูกค้า (ไม่บังคับ)
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="optional@email.com"
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
                หมายเหตุ
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เช่น ขอเช็กอินเลท"
                className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DCE8E2] px-5 py-2.5 text-sm font-semibold text-[#4C5F56]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143327] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>บันทึกการจอง & ตัดสต็อก</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
