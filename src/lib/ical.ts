import { createAdminClient } from "@/lib/supabase/server";

export interface ParsedIcalEvent {
  uid: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  summary: string;
}

function toIcalDate(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

function parseIcalDateValue(raw: string): string | null {
  const cleaned = raw.trim().split("T")[0].replace(/[^0-9]/g, "");
  if (cleaned.length !== 8) return null;
  const y = cleaned.slice(0, 4);
  const m = cleaned.slice(4, 6);
  const d = cleaned.slice(6, 8);
  return `${y}-${m}-${d}`;
}

export function parseIcalEvents(icsText: string): ParsedIcalEvent[] {
  // Unfold RFC 5545 folded lines
  const unfolded = icsText.replace(/\r?\n[ \t]/g, "");
  const lines = unfolded.split(/\r?\n/);

  const events: ParsedIcalEvent[] = [];
  let inEvent = false;
  let uid = "";
  let dtStart: string | null = null;
  let dtEnd: string | null = null;
  let summary = "OTA Reservation";

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "BEGIN:VEVENT") {
      inEvent = true;
      uid = "";
      dtStart = null;
      dtEnd = null;
      summary = "OTA Reservation";
      continue;
    }

    if (trimmed === "END:VEVENT") {
      if (inEvent && dtStart) {
        let resolvedEnd = dtEnd;
        if (!resolvedEnd || resolvedEnd <= dtStart) {
          const next = new Date(dtStart);
          next.setDate(next.getDate() + 1);
          resolvedEnd = next.toISOString().split("T")[0];
        }
        events.push({
          uid: uid || `${dtStart}-${resolvedEnd}`,
          startDate: dtStart,
          endDate: resolvedEnd,
          summary,
        });
      }
      inEvent = false;
      continue;
    }

    if (!inEvent) continue;

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex === -1) continue;
    const keyPart = trimmed.slice(0, colonIndex).toUpperCase();
    const valuePart = trimmed.slice(colonIndex + 1);
    const baseKey = keyPart.split(";")[0];

    if (baseKey === "UID") {
      uid = valuePart.trim();
    } else if (baseKey === "DTSTART") {
      dtStart = parseIcalDateValue(valuePart);
    } else if (baseKey === "DTEND") {
      dtEnd = parseIcalDateValue(valuePart);
    } else if (baseKey === "SUMMARY") {
      summary = valuePart.trim() || "OTA Reservation";
    }
  }

  return events;
}

export function buildIcalFeed(params: {
  unitName: string;
  branchName: string;
  blocks: Array<{
    id: string;
    start_date: string;
    end_date: string;
    source: string;
    reason?: string | null;
  }>;
}): string {
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NONOTERU CHIANG MAI//PMS iCal Sync//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:NONOTERU ${params.branchName} - ${params.unitName}`,
  ];

  for (const block of params.blocks) {
    const start = toIcalDate(block.start_date);
    const end = toIcalDate(block.end_date);
    if (!start || !end || end <= start) continue;

    lines.push(
      "BEGIN:VEVENT",
      `UID:${block.id}@nonoteruchiangmai.com`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:NONOTERU Reserved (${params.unitName})`,
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

export async function syncUnitIcalFeed(params: {
  unitId: string;
  source: "booking_com" | "agoda";
  feedUrl: string;
}): Promise<{ eventsSynced: number; conflicts?: number; error?: string }> {
  const supabase = createAdminClient();
  const { unitId, source, feedUrl } = params;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(feedUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "NONOTERU-PMS-iCal-Sync/1.0",
        Accept: "text/calendar, text/plain, */*",
      },
      cache: "no-store",
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} fetching iCal feed`);
    }

    const icsText = await response.text();
    const parsedEvents = parseIcalEvents(icsText);
    const todayStr = new Date().toISOString().split("T")[0];

    const activeEvents = parsedEvents.filter((ev) => ev.endDate >= todayStr);

    // Remove previous blocks imported from this specific OTA source on this unit
    await supabase
      .from("blocked_dates")
      .delete()
      .eq("unit_id", unitId)
      .eq("source", source);

    let insertedCount = 0;
    let conflictCount = 0;
    for (const ev of activeEvents) {
      const { error: insertErr } = await supabase.from("blocked_dates").insert({
        unit_id: unitId,
        start_date: ev.startDate,
        end_date: ev.endDate,
        source,
        external_uid: ev.uid,
        reason: ev.summary,
      });

      if (!insertErr) {
        insertedCount += 1;
      } else if (insertErr.code === "23P01") {
        // 23P01 = these dates are already blocked on this unit (direct booking, manual
        // block or the other OTA). Count it so staff can check for a double sale.
        conflictCount += 1;
      } else {
        console.warn("iCal insert skip:", insertErr.message);
      }
    }

    await Promise.all([
      supabase
        .from("units")
        .update({ last_synced_at: new Date().toISOString() })
        .eq("id", unitId),
      supabase.from("ical_sync_logs").insert({
        unit_id: unitId,
        source,
        status: "success",
        events_synced: insertedCount,
        message:
          conflictCount > 0
            ? `Imported ${insertedCount} active event(s); ${conflictCount} overlapped dates already blocked on this unit (check for a double sale)`
            : `Imported ${insertedCount} active event(s)`,
      }),
    ]);

    return { eventsSynced: insertedCount, conflicts: conflictCount };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown sync error";
    await supabase.from("ical_sync_logs").insert({
      unit_id: unitId,
      source,
      status: "error",
      events_synced: 0,
      message,
    });
    return { eventsSynced: 0, error: message };
  }
}
