import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isOwnerOrAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";
import {
  MOCK_BRANCHES,
  MOCK_GALLERY_ITEMS,
  MOCK_ROOM_TYPES,
  MOCK_SEASONAL_RATES,
} from "@/data/mockData";

export async function GET(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized) {
    return NextResponse.json(
      { error: session.error || "Unauthorized" },
      { status: 401 }
    );
  }

  if (session.isDemoMode) {
    const today = new Date();
    const fmt = (offset: number) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      return d.toISOString().split("T")[0];
    };

    const demoUnits = [
      { id: "u-1", room_type_id: "aaaa1111-1111-4111-8111-111111111101", unit_name: "KMK-P201", housekeeping_status: "clean", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-2", room_type_id: "aaaa1111-1111-4111-8111-111111111101", unit_name: "KMK-P202", housekeeping_status: "dirty", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-3", room_type_id: "aaaa1111-1111-4111-8111-111111111102", unit_name: "KMK-D1-Bed1", housekeeping_status: "clean", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-4", room_type_id: "aaaa1111-1111-4111-8111-111111111102", unit_name: "KMK-D1-Bed2", housekeeping_status: "clean", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-5", room_type_id: "bbbb2222-2222-4222-8222-222222222201", unit_name: "KD-D1-Bed1", housekeeping_status: "clean", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-6", room_type_id: "bbbb2222-2222-4222-8222-222222222201", unit_name: "KD-D1-Bed2", housekeeping_status: "maintenance", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
      { id: "u-7", room_type_id: "bbbb2222-2222-4222-8222-222222222202", unit_name: "KD-F301", housekeeping_status: "clean", is_active: true, ical_import_url_booking: "", ical_import_url_agoda: "", last_synced_at: null },
    ];

    const demoBookings = [
      {
        id: "bk-1",
        booking_ref: "NNT-2026A1",
        branch_id: MOCK_BRANCHES[0].id,
        unit_id: "u-1",
        guest_name: "Nattapong S.",
        guest_email: "nattapong@example.com",
        guest_phone: "0812345678",
        guests_count: 2,
        check_in: fmt(0),
        check_out: fmt(3),
        total_price: 4023,
        amount_paid: 4023,
        deposit_percent: 100,
        payment_method: "stripe",
        payment_status: "paid",
        booking_status: "checked_in",
        source: "direct_web",
        notes: "Early arrival",
        created_at: new Date().toISOString(),
      },
      {
        id: "bk-2",
        booking_ref: "NNT-2026B2",
        branch_id: MOCK_BRANCHES[1].id,
        unit_id: "u-7",
        guest_name: "Emily Watson",
        guest_email: "emily@example.com",
        guest_phone: "+44 7700 900077",
        guests_count: 4,
        check_in: fmt(1),
        check_out: fmt(4),
        total_price: 6183,
        amount_paid: 3092,
        deposit_percent: 50,
        payment_method: "cash",
        payment_status: "deposit_paid",
        booking_status: "confirmed",
        source: "line",
        notes: "50% deposit via LINE",
        created_at: new Date().toISOString(),
      },
    ];

    const demoBlocks = [
      { id: "blk-1", unit_id: "u-1", start_date: fmt(0), end_date: fmt(3), source: "direct_web", booking_id: "bk-1", reason: "NNT-2026A1 - Nattapong S." },
      { id: "blk-2", unit_id: "u-3", start_date: fmt(2), end_date: fmt(5), source: "booking_com", booking_id: null, reason: "Booking.com #44891" },
      { id: "blk-3", unit_id: "u-5", start_date: fmt(1), end_date: fmt(3), source: "agoda", booking_id: null, reason: "Agoda #99182" },
      { id: "blk-4", unit_id: "u-6", start_date: fmt(0), end_date: fmt(2), source: "manual_block", booking_id: null, reason: "AC Maintenance" },
      { id: "blk-5", unit_id: "u-7", start_date: fmt(1), end_date: fmt(4), source: "line", booking_id: "bk-2", reason: "NNT-2026B2 - Emily Watson" },
    ];

    return NextResponse.json({
      session,
      branches: MOCK_BRANCHES,
      roomTypes: MOCK_ROOM_TYPES,
      seasonalRates: MOCK_SEASONAL_RATES,
      units: demoUnits,
      bookings: demoBookings,
      blockedDates: demoBlocks,
      galleryItems: MOCK_GALLERY_ITEMS,
      syncLogs: [],
      userRoles: isOwnerOrAdmin(session.role)
        ? [
            { user_id: "dev-owner-1", role: "owner", display_name: "Hotel Owner (Demo)" },
            { user_id: "dev-fd-1", role: "front_desk", display_name: "Front Desk Staff (Demo)" },
          ]
        : [],
    });
  }

  const supabase = createAdminClient();
  const [
    { data: branches },
    { data: roomTypes },
    { data: seasonalRates },
    { data: units },
    { data: bookings },
    { data: blockedDates },
    { data: galleryItems },
    { data: syncLogs },
    userRolesRes,
  ] = await Promise.all([
    supabase.from("branches").select("*").order("slug"),
    supabase.from("room_types").select("*").order("sort_order"),
    supabase.from("seasonal_rates").select("*").order("start_date"),
    supabase.from("units").select("*").order("unit_name"),
    supabase
      .from("bookings")
      .select("*")
      .order("check_in", { ascending: false })
      .limit(200),
    supabase
      .from("blocked_dates")
      .select("*")
      .order("start_date", { ascending: true })
      .limit(500),
    supabase.from("gallery_items").select("*").order("created_at", { ascending: false }),
    supabase
      .from("ical_sync_logs")
      .select("*")
      .order("synced_at", { ascending: false })
      .limit(50),
    isOwnerOrAdmin(session.role)
      ? supabase.from("user_roles").select("*").order("created_at")
      : Promise.resolve({ data: [] }),
  ]);

  return NextResponse.json({
    session,
    branches: branches || [],
    roomTypes: roomTypes || [],
    seasonalRates: seasonalRates || [],
    units: units || [],
    bookings: bookings || [],
    blockedDates: blockedDates || [],
    galleryItems: galleryItems || [],
    syncLogs: syncLogs || [],
    userRoles: userRolesRes.data || [],
  });
}
