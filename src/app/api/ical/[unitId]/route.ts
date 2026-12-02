import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/availability";
import { createAdminClient } from "@/lib/supabase/server";

function toIcalDate(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ unitId: string }> }
) {
  const { unitId } = await context.params;

  if (!isSupabaseConfigured()) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    const dayAfter = new Date(Date.now() + 86400000 * 3)
      .toISOString()
      .split("T")[0];
    const nowStamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const demoIcs = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NONOTERU CHIANG MAI//PMS iCal Sync//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:NONOTERU Demo Unit ${unitId}`,
      "BEGIN:VEVENT",
      `UID:demo-${unitId}@nonoteruchiangmai.com`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${toIcalDate(tomorrow)}`,
      `DTEND;VALUE=DATE:${toIcalDate(dayAfter)}`,
      "SUMMARY:NONOTERU Reserved (Demo)",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    return new NextResponse(demoIcs + "\r\n", {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `inline; filename="nonoteru-${unitId}.ics"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  }

  const supabase = createAdminClient();
  const { data: unit, error: unitError } = await supabase
    .from("units")
    .select(
      `
      id,
      unit_name,
      room_types (
        name_en,
        branches (name_en)
      )
    `
    )
    .eq("id", unitId)
    .single();

  if (unitError || !unit) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  }

  const today = new Date().toISOString().split("T")[0];
  const [{ data: blocks }, { data: bookings }] = await Promise.all([
    supabase
      .from("blocked_dates")
      .select("id, start_date, end_date, source, booking_id, reason")
      .eq("unit_id", unitId)
      .gte("end_date", today),
    supabase
      .from("bookings")
      .select("id, booking_ref, check_in, check_out, source")
      .eq("unit_id", unitId)
      .neq("booking_status", "cancelled")
      .in("payment_status", ["paid", "deposit_paid"])
      .gte("check_out", today),
  ]);

  const blockBookingIds = new Set(
    (blocks || []).map((b) => b.booking_id).filter(Boolean)
  );

  const combinedEvents: Array<{
    uid: string;
    startDate: string;
    endDate: string;
    summary: string;
  }> = [];

  for (const b of blocks || []) {
    combinedEvents.push({
      uid: `blk-${b.id}@nonoteruchiangmai.com`,
      startDate: b.start_date,
      endDate: b.end_date,
      summary: `NONOTERU Reserved (${unit.unit_name})`,
    });
  }

  for (const bk of bookings || []) {
    if (blockBookingIds.has(bk.id)) continue;
    combinedEvents.push({
      uid: `bk-${bk.id}@nonoteruchiangmai.com`,
      startDate: bk.check_in,
      endDate: bk.check_out,
      summary: `NONOTERU Booking ${bk.booking_ref} (${unit.unit_name})`,
    });
  }

  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const roomMeta = unit.room_types as unknown as {
    name_en: string;
    branches: { name_en: string };
  };
  const calName = `NONOTERU ${roomMeta?.branches?.name_en || ""} - ${unit.unit_name}`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NONOTERU CHIANG MAI//PMS iCal Sync//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${calName}`,
  ];

  for (const ev of combinedEvents) {
    const start = toIcalDate(ev.startDate);
    const end = toIcalDate(ev.endDate);
    if (!start || !end || end <= start) continue;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.uid}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${ev.summary}`,
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  const body = lines.join("\r\n") + "\r\n";

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="nonoteru-${unit.unit_name}.ics"`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
