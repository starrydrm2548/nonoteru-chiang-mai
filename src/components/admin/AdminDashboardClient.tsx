"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  DollarSign,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatTHB } from "@/lib/pricing";
import {
  Booking,
  Branch,
  GalleryItem,
  HousekeepingStatus,
  RoomType,
  SeasonalRate,
  Unit,
  UserRole,
} from "@/types/database";
import {
  AdminInventoryCalendar,
  BlockedDateItem,
} from "./AdminInventoryCalendar";
import { ManualBookingModal } from "./ManualBookingModal";

type AdminTab =
  | "calendar"
  | "bookings"
  | "housekeeping"
  | "pricing"
  | "ical"
  | "media"
  | "users";

interface DashboardData {
  session: {
    authorized: boolean;
    userId: string | null;
    email: string | null;
    role: UserRole;
    isDemoMode: boolean;
  };
  branches: Branch[];
  roomTypes: RoomType[];
  seasonalRates: SeasonalRate[];
  units: Unit[];
  bookings: Booking[];
  blockedDates: BlockedDateItem[];
  galleryItems: GalleryItem[];
  syncLogs: Array<{
    id: string;
    unit_id: string;
    source: string;
    status: string;
    events_synced: number;
    message: string;
    synced_at: string;
  }>;
  userRoles: Array<{
    user_id: string;
    role: UserRole;
    display_name: string | null;
  }>;
}

/** Cancelled bookings and unpaid web checkouts are noise for front-desk staff. */
function isInactiveBooking(bk: Booking) {
  return (
    bk.booking_status === "cancelled" ||
    (bk.source === "direct_web" && bk.payment_status === "pending")
  );
}

export function AdminDashboardClient() {
  const router = useRouter();
  const isDev = process.env.NODE_ENV === "development";

  const [devRole, setDevRole] = useState<UserRole>("owner");
  const [showInactiveBookings, setShowInactiveBookings] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("calendar");
  const [toast, setToast] = useState<string | null>(null);

  // Manual Booking Modal state
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [preselectedUnitId, setPreselectedUnitId] = useState<
    string | undefined
  >();
  const [preselectedDate, setPreselectedDate] = useState<string | undefined>();

  // Pricing form state
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { base_price: string; extra_guest_fee: string }>
  >({});
  const [seasonForm, setSeasonForm] = useState({
    roomTypeId: "",
    name: "Chiang Mai High Season",
    start_date: "",
    end_date: "",
    nightly_rate: "",
  });
  const [manualBlockForm, setManualBlockForm] = useState({
    unitId: "",
    startDate: "",
    endDate: "",
    reason: "Maintenance / Owner Hold",
  });

  // iCal drafts state
  const [icalDrafts, setIcalDrafts] = useState<
    Record<string, { booking: string; agoda: string }>
  >({});
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null);
  const [syncingIcal, setSyncingIcal] = useState(false);

  // Media upload state
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaBranchId, setMediaBranchId] = useState("");
  const [mediaCategory, setMediaCategory] = useState<"room" | "exterior" | "lounge">("room");
  const [mediaBuildingTh, setMediaBuildingTh] = useState("");
  const [mediaBuildingEn, setMediaBuildingEn] = useState("");
  const [mediaRoomTh, setMediaRoomTh] = useState("");
  const [mediaRoomEn, setMediaRoomEn] = useState("");
  const [mediaAttachRoomId, setMediaAttachRoomId] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // User Role form state
  const [userForm, setUserForm] = useState({
    userId: "",
    role: "front_desk" as UserRole,
    displayName: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const getHeaders = useCallback(
    (json = true): Record<string, string> => {
      const h: Record<string, string> = {};
      if (json) h["Content-Type"] = "application/json";
      if (isDev) h["x-dev-role"] = devRole;
      return h;
    },
    [isDev, devRole]
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", {
        headers: getHeaders(false),
        cache: "no-store",
      });

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const json: DashboardData & { error?: string } = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Failed to load PMS dashboard");
        return;
      }

      setData(json);
      setAuthError(null);

      // Seed drafts
      const pDrafts: Record<
        string,
        { base_price: string; extra_guest_fee: string }
      > = {};
      for (const rt of json.roomTypes) {
        pDrafts[rt.id] = {
          base_price: String(rt.base_price),
          extra_guest_fee: String(rt.extra_guest_fee),
        };
      }
      setPriceDrafts(pDrafts);

      const iDrafts: Record<string, { booking: string; agoda: string }> = {};
      for (const u of json.units) {
        iDrafts[u.id] = {
          booking: u.ical_import_url_booking || "",
          agoda: u.ical_import_url_agoda || "",
        };
      }
      setIcalDrafts(iDrafts);

      if (json.roomTypes[0] && !seasonForm.roomTypeId) {
        setSeasonForm((prev) => ({
          ...prev,
          roomTypeId: json.roomTypes[0].id,
        }));
      }
      if (json.units[0] && !manualBlockForm.unitId) {
        setManualBlockForm((prev) => ({ ...prev, unitId: json.units[0].id }));
      }
      if (json.branches[0] && !mediaBranchId) {
        setMediaBranchId(json.branches[0].id);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Unable to connect to dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [getHeaders, router, seasonForm.roomTypeId, manualBlockForm.unitId, mediaBranchId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const effectiveRole: UserRole = isDev
    ? devRole
    : data?.session.role || "front_desk";
  const isOwner = effectiveRole === "owner" || effectiveRole === "admin";

  // Ensure front_desk doesn't stay on restricted tab after Dev Role Switcher toggle
  useEffect(() => {
    if (
      !isOwner &&
      ["pricing", "ical", "media", "users"].includes(activeTab)
    ) {
      setActiveTab("calendar");
    }
  }, [isOwner, activeTab]);

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if in demo mode
    }
    router.push("/admin/login");
  };

  const handleUpdateHousekeeping = async (
    unitId: string,
    status: HousekeepingStatus
  ) => {
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ id: unitId, housekeeping_status: status }),
    });
    if (res.ok) {
      showToast(`อัปเดตสถานะแม่บ้านเป็น "${status}" แล้ว`);
      loadDashboard();
    }
  };

  const handleToggleUnitActive = async (unitId: string, isActive: boolean) => {
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ id: unitId, is_active: isActive }),
    });
    if (res.ok) {
      showToast(isActive ? "เปิดขายห้องพักแล้ว" : "ปิดการขายห้องพักแล้ว");
      loadDashboard();
    }
  };

  const handleUpdateBooking = async (
    id: string,
    updates: Record<string, unknown>,
    label: string
  ) => {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) {
      showToast(label);
      loadDashboard();
    }
  };

  const handleSaveRoomPrice = async (roomTypeId: string) => {
    const draft = priceDrafts[roomTypeId];
    if (!draft) return;
    const res = await fetch("/api/admin/pricing", {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        roomTypeId,
        base_price: Number(draft.base_price),
        extra_guest_fee: Number(draft.extra_guest_fee),
      }),
    });
    if (res.ok) {
      showToast("บันทึกราคาห้องพักเรียบร้อยแล้ว");
      loadDashboard();
    }
  };

  const handleAddSeasonalRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/pricing", {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        roomTypeId: seasonForm.roomTypeId,
        name: seasonForm.name,
        start_date: seasonForm.start_date,
        end_date: seasonForm.end_date,
        nightly_rate: Number(seasonForm.nightly_rate),
      }),
    });
    if (res.ok) {
      showToast("เพิ่มราคาช่วงเทศกาลแล้ว");
      loadDashboard();
    }
  };

  const handleDeleteSeasonalRate = async (id: string) => {
    const res = await fetch(`/api/admin/pricing?id=${id}`, {
      method: "DELETE",
      headers: getHeaders(false),
    });
    if (res.ok) {
      showToast("ลบราคาช่วงเทศกาลแล้ว");
      loadDashboard();
    }
  };

  const handleCreateManualBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/units", {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(manualBlockForm),
    });
    if (res.ok) {
      showToast("ปิดวันว่างในปฏิทินแล้ว");
      loadDashboard();
    } else {
      const json = await res.json();
      showToast(json.error || "ไม่สามารถปิดวันที่ซ้ำซ้อนได้");
    }
  };

  const handleRemoveManualBlock = async (blockId: string) => {
    const res = await fetch(`/api/admin/units?blockId=${blockId}`, {
      method: "DELETE",
      headers: getHeaders(false),
    });
    if (res.ok) {
      showToast("ปลดล็อกวันที่แล้ว");
      loadDashboard();
    }
  };

  const handleSaveIcalUrls = async (unitId: string) => {
    const draft = icalDrafts[unitId];
    if (!draft) return;
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        id: unitId,
        ical_import_url_booking: draft.booking,
        ical_import_url_agoda: draft.agoda,
      }),
    });
    if (res.ok) {
      showToast("บันทึกลิงก์ iCal ของ Booking.com / Agoda แล้ว");
      loadDashboard();
    }
  };

  const handleCopyOutboundIcal = async (unitId: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/api/ical/${unitId}`;
    await navigator.clipboard.writeText(url);
    setCopiedUnitId(unitId);
    showToast("คัดลอกลิงก์ iCal ขาออกเรียบร้อยแล้ว");
    setTimeout(() => setCopiedUnitId(null), 2000);
  };

  const handleSyncIcalNow = async (unitId?: string) => {
    setSyncingIcal(true);
    try {
      const endpoint = unitId
        ? `/api/cron/sync-ical?unitId=${unitId}`
        : "/api/cron/sync-ical";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: getHeaders(false),
      });
      const json = await res.json();
      if (res.ok) {
        showToast(
          `ซิงก์ปฏิทิน OTA สำเร็จ (${json.syncedFeedsCount || 0} feed)`
        );
        loadDashboard();
      } else {
        showToast(json.error || "Sync failed");
      }
    } finally {
      setSyncingIcal(false);
    }
  };

  const handleUploadMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile || !mediaBranchId) return;
    setUploadingMedia(true);

    try {
      const branch = data?.branches.find((b) => b.id === mediaBranchId);
      const fd = new FormData();
      fd.append("file", mediaFile);
      fd.append("branchId", mediaBranchId);
      fd.append("branchSlug", branch?.slug || "klong-mae-kha");
      fd.append("category", mediaCategory);
      fd.append("buildingLabelTh", mediaBuildingTh);
      fd.append("buildingLabelEn", mediaBuildingEn);
      fd.append("roomLabelTh", mediaRoomTh);
      fd.append("roomLabelEn", mediaRoomEn);
      fd.append("attachRoomTypeId", mediaAttachRoomId);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: isDev ? { "x-dev-role": devRole } : undefined,
        body: fd,
      });

      const json = await res.json();
      if (res.ok) {
        showToast("อัปโหลดรูปภาพไปยัง Supabase Storage สำเร็จ");
        setMediaFile(null);
        setMediaBuildingTh("");
        setMediaBuildingEn("");
        setMediaRoomTh("");
        setMediaRoomEn("");
        loadDashboard();
      } else {
        showToast(json.error || "Upload failed");
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    const res = await fetch(`/api/admin/media?id=${id}`, {
      method: "DELETE",
      headers: getHeaders(false),
    });
    if (res.ok) {
      showToast("ลบรูปภาพเรียบร้อยแล้ว");
      loadDashboard();
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(userForm),
    });
    const json = await res.json();
    if (res.ok) {
      showToast("บันทึกสิทธิ์ผู้ใช้งานเรียบร้อยแล้ว");
      setUserForm({ userId: "", role: "front_desk", displayName: "" });
      loadDashboard();
    } else {
      showToast(json.error || "Failed to assign role");
    }
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1E4D3B]" />
      </div>
    );
  }

  if (authError && !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm font-semibold text-red-700">{authError}</p>
        <button
          type="button"
          onClick={() => router.push("/admin/login")}
          className="mt-4 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          ไปหน้าเข้าสู่ระบบ
        </button>
      </div>
    );
  }

  if (!data) return null;

  const tabs: Array<{
    key: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    ownerOnly?: boolean;
  }> = [
    { key: "calendar", label: "ปฏิทินห้องว่าง", icon: Calendar },
    { key: "bookings", label: "รายการจอง & เช็กอิน", icon: ClipboardList },
    { key: "housekeeping", label: "สถานะแม่บ้าน", icon: Sparkles },
    { key: "pricing", label: "ราคา & ปิดห้อง", icon: DollarSign, ownerOnly: true },
    { key: "ical", label: "ซิงก์ OTA (iCal)", icon: RefreshCw, ownerOnly: true },
    { key: "media", label: "จัดการรูปภาพ", icon: ImagePlus, ownerOnly: true },
    { key: "users", label: "ผู้ใช้งาน", icon: Users, ownerOnly: true },
  ];

  const visibleTabs = tabs.filter((t) => !t.ownerOnly || isOwner);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Dev-Only Role Switcher */}
      {isDev && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-900">
            <Shield className="h-4 w-4" />
            <span>DEV ROLE SWITCHER (แสดงเฉพาะ Development Mode):</span>
            {data.session.isDemoMode && (
              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px]">
                Demo Mock DB
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(["owner", "front_desk"] as UserRole[]).map((roleOption) => (
              <button
                key={roleOption}
                type="button"
                onClick={() => setDevRole(roleOption)}
                className={`rounded-full px-3.5 py-1 font-bold transition ${
                  devRole === roleOption
                    ? "bg-[#1E4D3B] text-white"
                    : "bg-white text-[#3B4A43] border border-amber-300"
                }`}
              >
                {roleOption === "owner" ? "Owner (สิทธิ์เต็ม)" : "Front Desk (ฟรอนต์)"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-[#143327] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#82B39E]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#DCE8E2] bg-white p-6 shadow-card sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8F3EE] px-3 py-1 text-xs font-bold text-[#1E4D3B]">
              ROLE: {effectiveRole.toUpperCase()}
            </span>
            <span className="text-xs text-[#5B7066]">
              {data.session.email || "Staff"}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#143327] sm:text-3xl">
            NONOTERU Admin PMS Lite
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPreselectedUnitId(undefined);
              setPreselectedDate(undefined);
              setManualModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#143327]"
          >
            <Plus className="h-4 w-4" />
            <span>+ สร้างการจองใหม่</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8E2] px-4 py-2.5 text-sm font-semibold text-[#4C5F56] hover:bg-[#F4F9F6]"
          >
            <LogOut className="h-4 w-4" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-[#1E4D3B] text-white shadow-sm"
                  : "border border-[#DCE8E2] bg-white text-[#3B4A43] hover:bg-[#F4F9F6]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {/* TAB 1: INVENTORY CALENDAR */}
        {activeTab === "calendar" && (
          <AdminInventoryCalendar
            branches={data.branches}
            roomTypes={data.roomTypes}
            units={data.units}
            blockedDates={data.blockedDates}
            bookings={data.bookings}
            currentRole={effectiveRole}
            onSelectEmptyCell={(unitId, dateIso) => {
              setPreselectedUnitId(unitId);
              setPreselectedDate(dateIso);
              setManualModalOpen(true);
            }}
            onRemoveManualBlock={handleRemoveManualBlock}
          />
        )}

        {/* TAB 2: BOOKINGS & CHECK-IN/OUT */}
        {activeTab === "bookings" && (
          <div className="space-y-3">
          <label className="flex items-center gap-2 text-xs text-[#4C5F56]">
            <input
              type="checkbox"
              checked={showInactiveBookings}
              onChange={(e) => setShowInactiveBookings(e.target.checked)}
            />
            <span>
              แสดงรายการที่ยกเลิก / จองเว็บแต่ยังไม่จ่าย (
              {data.bookings.filter(isInactiveBooking).length})
            </span>
          </label>
          <div className="overflow-x-auto rounded-2xl border border-[#DCE8E2] bg-white shadow-card">
            <table className="w-full min-w-[850px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[#EEF4F1] bg-[#F4F9F6] text-xs font-bold text-[#143327]">
                <tr>
                  <th className="px-4 py-3">รหัสจอง</th>
                  <th className="px-4 py-3">สาขา / ห้อง</th>
                  <th className="px-4 py-3">ผู้เข้าพัก</th>
                  <th className="px-4 py-3">วันที่</th>
                  <th className="px-4 py-3">ยอด / ชำระเงิน</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F1]">
                {data.bookings
                  .filter((bk) => showInactiveBookings || !isInactiveBooking(bk))
                  .map((bk) => {
                  const branch = data.branches.find(
                    (b) => b.id === bk.branch_id
                  );
                  const unit = data.units.find((u) => u.id === bk.unit_id);
                  return (
                    <tr key={bk.id} className="hover:bg-[#F9FAF9]">
                      <td className="px-4 py-3 font-bold text-[#143327]">
                        <div>{bk.booking_ref}</div>
                        <span className="text-[10px] font-medium uppercase text-[#549178]">
                          {bk.source}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">
                          {branch?.name_th || "-"}
                        </div>
                        <div className="text-xs text-[#5B7066]">
                          {unit?.unit_name}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{bk.guest_name}</div>
                        <div className="text-xs text-[#5B7066]">
                          {bk.guest_phone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {bk.check_in} → {bk.check_out}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#1E4D3B]">
                          {formatTHB(bk.amount_paid)} /{" "}
                          {formatTHB(bk.total_price)}
                        </div>
                        <span className="text-[11px] text-[#5B7066]">
                          {bk.payment_method} · {bk.payment_status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            bk.booking_status === "checked_in"
                              ? "bg-emerald-100 text-emerald-800"
                              : bk.booking_status === "checked_out"
                                ? "bg-gray-100 text-gray-700"
                                : bk.booking_status === "cancelled"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-[#E8F3EE] text-[#1E4D3B]"
                          }`}
                        >
                          {bk.booking_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {bk.booking_status === "confirmed" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateBooking(
                                  bk.id,
                                  { booking_status: "checked_in" },
                                  `เช็กอิน ${bk.booking_ref} แล้ว`
                                )
                              }
                              className="rounded-lg bg-[#1E4D3B] px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Check-in
                            </button>
                          )}
                          {bk.booking_status === "checked_in" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateBooking(
                                  bk.id,
                                  { booking_status: "checked_out" },
                                  `เช็กเอาต์ ${bk.booking_ref} แล้ว`
                                )
                              }
                              className="rounded-lg bg-slate-700 px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Check-out
                            </button>
                          )}
                          {bk.payment_status !== "paid" &&
                            bk.booking_status !== "cancelled" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateBooking(
                                    bk.id,
                                    {
                                      payment_status: "paid",
                                      amount_paid: bk.total_price,
                                    },
                                    `บันทึกชำระครบ ${bk.booking_ref}`
                                  )
                                }
                                className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white"
                              >
                                Mark Paid
                              </button>
                            )}
                          {bk.booking_status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateBooking(
                                  bk.id,
                                  { booking_status: "cancelled" },
                                  `ยกเลิก ${bk.booking_ref} และคืนสต็อกแล้ว`
                                )
                              }
                              className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600"
                            >
                              ยกเลิก
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        )}

        {/* TAB 3: HOUSEKEEPING STATUS */}
        {activeTab === "housekeeping" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.units.map((unit) => {
              const room = data.roomTypes.find(
                (r) => r.id === unit.room_type_id
              );
              const branch = data.branches.find(
                (b) => b.id === room?.branch_id
              );
              return (
                <div
                  key={unit.id}
                  className="rounded-2xl border border-[#DCE8E2] bg-white p-5 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#549178]">
                        {branch?.name_th}
                      </span>
                      <h3 className="text-lg font-bold text-[#143327]">
                        {unit.unit_name}
                      </h3>
                      <p className="text-xs text-[#5B7066]">{room?.name_th}</p>
                    </div>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleUnitActive(unit.id, !unit.is_active)
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          unit.is_active
                            ? "bg-[#E8F3EE] text-[#1E4D3B]"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {unit.is_active ? "เปิดขาย" : "ปิดขาย"}
                      </button>
                    )}
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold text-[#3B4A43]">
                      สถานะแม่บ้าน (Housekeeping):
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          {
                            key: "clean",
                            label: "สะอาด",
                            activeClass: "bg-emerald-600 text-white",
                          },
                          {
                            key: "dirty",
                            label: "รอทำความสะอาด",
                            activeClass: "bg-amber-500 text-white",
                          },
                          {
                            key: "maintenance",
                            label: "ซ่อมบำรุง",
                            activeClass: "bg-red-600 text-white",
                          },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() =>
                            handleUpdateHousekeeping(unit.id, st.key)
                          }
                          className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition ${
                            unit.housekeeping_status === st.key
                              ? st.activeClass
                              : "border border-[#DCE8E2] bg-[#F9FAF9] text-[#4C5F56]"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: PRICING, SEASONAL RATES & MANUAL ROOM BLOCK (OWNER ONLY) */}
        {activeTab === "pricing" && isOwner && (
          <div className="space-y-6">
            {/* Base Prices */}
            <div className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card">
              <h2 className="font-serif text-xl font-bold text-[#143327]">
                ปรับราคาพื้นฐาน & ค่าผู้เข้าพักเสริม
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.roomTypes.map((rt) => {
                  const branch = data.branches.find(
                    (b) => b.id === rt.branch_id
                  );
                  const draft = priceDrafts[rt.id] || {
                    base_price: String(rt.base_price),
                    extra_guest_fee: String(rt.extra_guest_fee),
                  };
                  return (
                    <div
                      key={rt.id}
                      className="rounded-2xl border border-[#EEF4F1] bg-[#F9FAF9] p-4"
                    >
                      <p className="text-xs font-semibold text-[#549178]">
                        {branch?.name_th}
                      </p>
                      <h3 className="font-bold text-[#143327]">{rt.name_th}</h3>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold">
                            ราคาต่อคืน (บาท)
                          </label>
                          <input
                            type="number"
                            value={draft.base_price}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [rt.id]: {
                                  ...draft,
                                  base_price: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-[#DCE8E2] bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold">
                            ค่าเสริมผู้เข้าพัก (บาท)
                          </label>
                          <input
                            type="number"
                            value={draft.extra_guest_fee}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [rt.id]: {
                                  ...draft,
                                  extra_guest_fee: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-[#DCE8E2] bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveRoomPrice(rt.id)}
                        className="mt-3 rounded-full bg-[#1E4D3B] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        บันทึกราคา
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Seasonal Rates + Manual Date Block */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card">
                <h2 className="font-serif text-lg font-bold text-[#143327]">
                  ราคาพิเศษช่วงเทศกาล (Seasonal Rates)
                </h2>
                <form
                  onSubmit={handleAddSeasonalRate}
                  className="mt-4 space-y-3"
                >
                  <select
                    value={seasonForm.roomTypeId}
                    onChange={(e) =>
                      setSeasonForm((p) => ({
                        ...p,
                        roomTypeId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  >
                    {data.roomTypes.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name_th}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={seasonForm.name}
                    onChange={(e) =>
                      setSeasonForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="ชื่อช่วงเทศกาล (เช่น Yi Peng)"
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="date"
                      required
                      value={seasonForm.start_date}
                      onChange={(e) =>
                        setSeasonForm((p) => ({
                          ...p,
                          start_date: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#DCE8E2] px-2.5 py-2 text-xs"
                    />
                    <input
                      type="date"
                      required
                      value={seasonForm.end_date}
                      onChange={(e) =>
                        setSeasonForm((p) => ({
                          ...p,
                          end_date: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#DCE8E2] px-2.5 py-2 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={seasonForm.nightly_rate}
                      onChange={(e) =>
                        setSeasonForm((p) => ({
                          ...p,
                          nightly_rate: e.target.value,
                        }))
                      }
                      placeholder="เรต/คืน"
                      className="rounded-xl border border-[#DCE8E2] px-2.5 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#1E4D3B] px-4 py-2 text-xs font-semibold text-white"
                  >
                    + เพิ่ม Seasonal Rate
                  </button>
                </form>

                <div className="mt-4 space-y-2">
                  {data.seasonalRates.map((sr) => {
                    const rt = data.roomTypes.find(
                      (r) => r.id === sr.room_type_id
                    );
                    return (
                      <div
                        key={sr.id}
                        className="flex items-center justify-between rounded-xl bg-[#F4F9F6] px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#143327]">
                            {sr.name} · {formatTHB(sr.nightly_rate)}
                          </p>
                          <p className="text-[#5B7066]">
                            {rt?.name_en} ({sr.start_date} → {sr.end_date})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSeasonalRate(sr.id)}
                          className="text-red-600 hover:underline"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Manual Date Block */}
              <div className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card">
                <h2 className="font-serif text-lg font-bold text-[#143327]">
                  ปิดการขายเฉพาะช่วงวันที่ (Manual Block)
                </h2>
                <form
                  onSubmit={handleCreateManualBlock}
                  className="mt-4 space-y-3"
                >
                  <select
                    value={manualBlockForm.unitId}
                    onChange={(e) =>
                      setManualBlockForm((p) => ({
                        ...p,
                        unitId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  >
                    {data.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.unit_name}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      required
                      value={manualBlockForm.startDate}
                      onChange={(e) =>
                        setManualBlockForm((p) => ({
                          ...p,
                          startDate: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                    />
                    <input
                      type="date"
                      required
                      value={manualBlockForm.endDate}
                      onChange={(e) =>
                        setManualBlockForm((p) => ({
                          ...p,
                          endDate: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={manualBlockForm.reason}
                    onChange={(e) =>
                      setManualBlockForm((p) => ({
                        ...p,
                        reason: e.target.value,
                      }))
                    }
                    placeholder="เหตุผล เช่น ซ่อมแอร์"
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-slate-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    ปิดวันว่างในระบบ & iCal
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ICAL OTA SYNC MANAGER (OWNER ONLY) */}
        {activeTab === "ical" && isOwner && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#CBE0D5] bg-[#F4F9F6] p-5">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#143327]">
                  ระบบซิงก์ปฏิทิน OTA (iCal Sync แทน ZUZU)
                </h2>
                <p className="mt-1 text-xs text-[#4C5F56]">
                  วางลิงก์ iCal ขาเข้าจาก Booking.com และ Agoda และนำลิงก์ iCal ขาออกของแต่ละห้อง/เตียงไปวางใน OTA (Cron ทำงานอัตโนมัติทุก 15 นาที)
                </p>
              </div>
              <button
                type="button"
                disabled={syncingIcal}
                onClick={() => handleSyncIcalNow()}
                className="inline-flex items-center gap-2 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143327] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${syncingIcal ? "animate-spin" : ""}`}
                />
                <span>Sync Now (ทุกห้อง)</span>
              </button>
            </div>

            <div className="space-y-4">
              {data.units.map((unit) => {
                const room = data.roomTypes.find(
                  (r) => r.id === unit.room_type_id
                );
                const draft = icalDrafts[unit.id] || { booking: "", agoda: "" };
                const isCopied = copiedUnitId === unit.id;

                return (
                  <div
                    key={unit.id}
                    className="rounded-2xl border border-[#DCE8E2] bg-white p-5 shadow-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <BedDouble className="h-5 w-5 text-[#1E4D3B]" />
                        <div>
                          <h3 className="font-bold text-[#143327]">
                            {unit.unit_name}
                          </h3>
                          <p className="text-xs text-[#5B7066]">
                            {room?.name_th}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyOutboundIcal(unit.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#1E4D3B] bg-[#F4F9F6] px-3.5 py-1.5 text-xs font-semibold text-[#1E4D3B]"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isCopied
                              ? "คัดลอกแล้ว!"
                              : "คัดลอกลิงก์ iCal ขาออก"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={syncingIcal}
                          onClick={() => handleSyncIcalNow(unit.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EE] px-3 py-1.5 text-xs font-semibold text-[#1E4D3B]"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Sync Now</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#003580]">
                          Booking.com Import iCal URL (.ics)
                        </label>
                        <input
                          type="url"
                          value={draft.booking}
                          onChange={(e) =>
                            setIcalDrafts((prev) => ({
                              ...prev,
                              [unit.id]: { ...draft, booking: e.target.value },
                            }))
                          }
                          placeholder="https://admin.booking.com/hotel/hoteladmin/ical.html?..."
                          className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-purple-700">
                          Agoda Import iCal URL (.ics)
                        </label>
                        <input
                          type="url"
                          value={draft.agoda}
                          onChange={(e) =>
                            setIcalDrafts((prev) => ({
                              ...prev,
                              [unit.id]: { ...draft, agoda: e.target.value },
                            }))
                          }
                          placeholder="https://ycs.agoda.com/en-us/api/ical/..."
                          className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSaveIcalUrls(unit.id)}
                        className="rounded-full bg-[#1E4D3B] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        บันทึก iCal URL
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 6: ADMIN MEDIA UPLOAD (SUPABASE STORAGE) */}
        {activeTab === "media" && isOwner && (
          <div className="space-y-6">
            <form
              onSubmit={handleUploadMedia}
              className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card"
            >
              <h2 className="font-serif text-xl font-bold text-[#143327]">
                อัปโหลดรูปภาพห้องพัก & แกลเลอรี (Supabase Storage: hotel-media)
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    สาขา *
                  </label>
                  <select
                    value={mediaBranchId}
                    onChange={(e) => setMediaBranchId(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  >
                    {data.branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name_th}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    หมวดหมู่
                  </label>
                  <select
                    value={mediaCategory}
                    onChange={(e) =>
                      setMediaCategory(
                        e.target.value as "room" | "exterior" | "lounge"
                      )
                    }
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  >
                    <option value="room">ห้องพัก (Room)</option>
                    <option value="exterior">หน้าตึก (Exterior)</option>
                    <option value="lounge">
                      พื้นที่ส่วนกลาง/มุมเครื่องดื่ม (Lounge)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    เพิ่มเข้าห้องพัก (ไม่บังคับ)
                  </label>
                  <select
                    value={mediaAttachRoomId}
                    onChange={(e) => setMediaAttachRoomId(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                  >
                    <option value="">-- เฉพาะแกลเลอรี --</option>
                    {data.roomTypes
                      .filter((r) => r.branch_id === mediaBranchId)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name_th}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={mediaBuildingTh}
                  onChange={(e) => setMediaBuildingTh(e.target.value)}
                  placeholder="ป้ายกำกับตึก (ไทย) เช่น ตึกสาขาคลองแม่ข่า · ชั้น 2"
                  className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={mediaBuildingEn}
                  onChange={(e) => setMediaBuildingEn(e.target.value)}
                  placeholder="Building Label (EN) e.g. Klong Mae Kha · 2F"
                  className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={mediaRoomTh}
                  onChange={(e) => setMediaRoomTh(e.target.value)}
                  placeholder="ชื่อห้อง/โซน (ไทย)"
                  className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={mediaRoomEn}
                  onChange={(e) => setMediaRoomEn(e.target.value)}
                  placeholder="Room/Zone Label (EN)"
                  className="rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                  className="text-sm text-[#3B4A43]"
                />
                <button
                  type="submit"
                  disabled={uploadingMedia}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {uploadingMedia ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>อัปโหลดรูปภาพ</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#DCE8E2] bg-white shadow-card"
                >
                  <img
                    src={item.image_url}
                    alt={item.room_label_en}
                    className="h-44 w-full object-cover"
                  />
                  <div className="flex items-center justify-between p-3.5">
                    <div>
                      <p className="text-[11px] font-bold text-[#549178]">
                        {item.branch_slug} · {item.building_label_th}
                      </p>
                      <p className="text-sm font-semibold text-[#143327]">
                        {item.room_label_th}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(item.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: STAFF USER ROLES (OWNER ONLY) */}
        {activeTab === "users" && isOwner && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleAssignRole}
              className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card"
            >
              <h2 className="font-serif text-lg font-bold text-[#143327]">
                กำหนดสิทธิ์พนักงาน (Supabase Auth UUID)
              </h2>
              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={userForm.userId}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, userId: e.target.value }))
                  }
                  placeholder="Supabase Auth User UUID"
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={userForm.displayName}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, displayName: e.target.value }))
                  }
                  placeholder="ชื่อพนักงาน (เช่น คุณเอ - ฟรอนต์คลองแม่ข่า)"
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                />
                <select
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm((p) => ({
                      ...p,
                      role: e.target.value as UserRole,
                    }))
                  }
                  className="w-full rounded-xl border border-[#DCE8E2] px-3 py-2 text-sm"
                >
                  <option value="front_desk">Front Desk (ฟรอนต์)</option>
                  <option value="admin">Admin (ผู้ดูแลระบบ)</option>
                  <option value="owner">Owner (เจ้าของโรงแรม)</option>
                </select>
                <button
                  type="submit"
                  className="rounded-full bg-[#1E4D3B] px-5 py-2 text-sm font-semibold text-white"
                >
                  บันทึกสิทธิ์ผู้ใช้
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-[#DCE8E2] bg-white p-6 shadow-card">
              <h2 className="font-serif text-lg font-bold text-[#143327]">
                รายชื่อสิทธิ์พนักงานในระบบ
              </h2>
              <div className="mt-4 space-y-2.5">
                {data.userRoles.map((ur) => (
                  <div
                    key={ur.user_id}
                    className="flex items-center justify-between rounded-xl bg-[#F4F9F6] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#143327]">
                        {ur.display_name || "Staff"}
                      </p>
                      <p className="font-mono text-[10px] text-[#5B7066]">
                        {ur.user_id}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#1E4D3B] px-3 py-1 font-bold uppercase text-white">
                      {ur.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Manual Booking Modal */}
      {/* Mount only while open so each open starts from the clicked unit/date */}
      {manualModalOpen && (
      <ManualBookingModal
        key={`${preselectedUnitId ?? ""}-${preselectedDate ?? ""}`}
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onCreated={() => {
          showToast("บันทึกการจองใหม่และตัดสต็อกเรียบร้อยแล้ว");
          loadDashboard();
        }}
        branches={data.branches}
        roomTypes={data.roomTypes}
        units={data.units}
        seasonalRates={data.seasonalRates}
        currentRole={effectiveRole}
        preselectedUnitId={preselectedUnitId}
        preselectedDate={preselectedDate}
      />
      )}
    </div>
  );
}
