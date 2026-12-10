import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/availability";
import { syncUnitIcalFeed } from "@/lib/ical";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { BOOKING_ENABLED } from "@/lib/features";

async function authorizeRequest(request: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  // 1. Vercel Cron Bearer Secret
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }

  // 2. Allow Vercel internal cron header when CRON_SECRET is unset in dev
  if (!cronSecret && process.env.NODE_ENV === "development") {
    return true;
  }

  // 3. Authenticated admin/owner/front_desk triggering manual "Sync Now"
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return false;

      const admin = createAdminClient();
      const { data: roleRow } = await admin
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();
      return Boolean(
        roleRow && ["owner", "admin", "front_desk"].includes(roleRow.role)
      );
    } catch {
      return false;
    }
  }

  return false;
}

async function runSync(request: NextRequest) {
  const authorized = await authorizeRequest(request);
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "demo",
      syncedUnits: 0,
      results: [],
      message: "Supabase not configured; demo mode skipped external sync.",
    });
  }

  const { searchParams } = new URL(request.url);
  const unitIdFilter = searchParams.get("unitId");

  const supabase = createAdminClient();
  let query = supabase
    .from("units")
    .select("id, unit_name, ical_import_url_booking, ical_import_url_agoda")
    .eq("is_active", true);

  if (unitIdFilter) {
    query = query.eq("id", unitIdFilter);
  }

  const { data: units, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results: Array<{
    unitId: string;
    unitName: string;
    source: "booking_com" | "agoda";
    eventsSynced: number;
    error?: string;
  }> = [];

  for (const unit of units || []) {
    if (unit.ical_import_url_booking) {
      const res = await syncUnitIcalFeed({
        unitId: unit.id,
        source: "booking_com",
        feedUrl: unit.ical_import_url_booking,
      });
      results.push({
        unitId: unit.id,
        unitName: unit.unit_name,
        source: "booking_com",
        ...res,
      });
    }

    if (unit.ical_import_url_agoda) {
      const res = await syncUnitIcalFeed({
        unitId: unit.id,
        source: "agoda",
        feedUrl: unit.ical_import_url_agoda,
      });
      results.push({
        unitId: unit.id,
        unitName: unit.unit_name,
        source: "agoda",
        ...res,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    syncedAt: new Date().toISOString(),
    syncedFeedsCount: results.length,
    results,
  });
}

export async function GET(request: NextRequest) {
  if (!BOOKING_ENABLED) {
    return NextResponse.json({ skipped: true, reason: "OTA sync is disabled." });
  }
  return runSync(request);
}

export async function POST(request: NextRequest) {
  if (!BOOKING_ENABLED) {
    return NextResponse.json({ skipped: true, reason: "OTA sync is disabled." });
  }
  return runSync(request);
}
