import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isOwnerOrAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";

const UpdateUnitSchema = z.object({
  id: z.string().min(1),
  housekeeping_status: z.enum(["clean", "dirty", "maintenance"]).optional(),
  is_active: z.boolean().optional(),
  ical_import_url_booking: z.string().nullable().optional(),
  ical_import_url_agoda: z.string().nullable().optional(),
});

const ManualBlockSchema = z.object({
  unitId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().max(200).optional(),
});

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = UpdateUnitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid unit update" }, { status: 400 });
  }

  const { id, housekeeping_status, is_active, ical_import_url_booking, ical_import_url_agoda } =
    parsed.data;

  // Front desk can ONLY update housekeeping_status
  const touchesAdminFields =
    is_active !== undefined ||
    ical_import_url_booking !== undefined ||
    ical_import_url_agoda !== undefined;

  if (touchesAdminFields && !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Only owner/admin can change room availability or iCal URLs." },
      { status: 403 }
    );
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true, unit: parsed.data });
  }

  const supabase = createAdminClient();
  const updatePayload: Record<string, unknown> = {};
  if (housekeeping_status !== undefined) {
    updatePayload.housekeeping_status = housekeeping_status;
  }
  if (is_active !== undefined) updatePayload.is_active = is_active;
  if (ical_import_url_booking !== undefined) {
    updatePayload.ical_import_url_booking = ical_import_url_booking || null;
  }
  if (ical_import_url_agoda !== undefined) {
    updatePayload.ical_import_url_agoda = ical_import_url_agoda || null;
  }

  const { data, error } = await supabase
    .from("units")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ unit: data });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Only owner/admin can manually block/unblock dates." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = ManualBlockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid block payload" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({
      block: {
        id: `demo-blk-${Date.now()}`,
        unit_id: parsed.data.unitId,
        start_date: parsed.data.startDate,
        end_date: parsed.data.endDate,
        source: "manual_block",
        reason: parsed.data.reason || "Closed by Owner",
      },
    });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("blocked_dates")
    .insert({
      unit_id: parsed.data.unitId,
      start_date: parsed.data.startDate,
      end_date: parsed.data.endDate,
      source: "manual_block",
      reason: parsed.data.reason || "Closed by Owner",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }

  return NextResponse.json({ block: data });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Only owner/admin can remove manual blocks." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const blockId = searchParams.get("blockId");
  if (!blockId) {
    return NextResponse.json({ error: "Missing blockId" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("blocked_dates")
    .delete()
    .eq("id", blockId)
    .eq("source", "manual_block");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
