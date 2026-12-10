import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/availability";
import { createAdminClient } from "@/lib/supabase/server";
import { BOOKING_ENABLED } from "@/lib/features";

export async function GET(request: NextRequest) {
  if (!BOOKING_ENABLED) {
    return NextResponse.json({ error: "Online booking is currently disabled." }, { status: 404 });
  }
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const ref = searchParams.get("ref");

  if (!sessionId && !ref) {
    return NextResponse.json(
      { error: "Missing session_id or ref" },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      booking: {
        booking_ref: ref || "NNT-DEMO001",
        payment_status: "paid",
        check_in: new Date(Date.now() + 86400000).toISOString().split("T")[0],
        check_out: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
        total_price: 2980,
        amount_paid: 2980,
        deposit_percent: 100,
        guest_name: "Demo Guest",
        branch_slug: "klong-mae-kha",
        branch_name_th: "สาขาคลองแม่ข่า",
        branch_name_en: "Klong Mae Kha Branch",
        branch_map_url: "https://maps.google.com/?q=Klong+Mae+Kha+Chiang+Mai",
        room_name_th: "ห้องส่วนตัว มินิมอล วิวสวน",
        room_name_en: "Minimalist Private Room",
        unit_name: "KMK-P201",
      },
    });
  }

  const supabase = createAdminClient();
  const baseQuery = supabase.from("bookings").select(`
    booking_ref,
    payment_status,
    check_in,
    check_out,
    guests_count,
    total_price,
    amount_paid,
    deposit_percent,
    guest_name,
    branches (slug, name_th, name_en, address_th, address_en, map_url),
    units (unit_name, room_types (name_th, name_en))
  `);

  const { data, error } = sessionId
    ? await baseQuery.eq("stripe_session_id", sessionId).single()
    : await baseQuery.eq("booking_ref", ref!).single();

  if (error || !data) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const branch = data.branches as unknown as {
    slug: string;
    name_th: string;
    name_en: string;
    address_th: string;
    address_en: string;
    map_url: string;
  };
  const unit = data.units as unknown as {
    unit_name: string;
    room_types: { name_th: string; name_en: string };
  };

  return NextResponse.json({
    booking: {
      booking_ref: data.booking_ref,
      payment_status: data.payment_status,
      check_in: data.check_in,
      check_out: data.check_out,
      guests_count: data.guests_count,
      total_price: Number(data.total_price),
      amount_paid: Number(data.amount_paid),
      deposit_percent: data.deposit_percent,
      guest_name: data.guest_name,
      branch_slug: branch?.slug,
      branch_name_th: branch?.name_th,
      branch_name_en: branch?.name_en,
      branch_address_th: branch?.address_th,
      branch_address_en: branch?.address_en,
      branch_map_url: branch?.map_url,
      room_name_th: unit?.room_types?.name_th,
      room_name_en: unit?.room_types?.name_en,
      unit_name: unit?.unit_name,
    },
  });
}
