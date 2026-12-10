import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isOwnerOrAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";

function revalidatePublicPages() {
  revalidatePath("/klong-mae-kha");
  revalidatePath("/kamphaeng-din");
  revalidatePath("/gallery");
}

const UpdateRoomPriceSchema = z.object({
  roomTypeId: z.string().min(1),
  base_price: z.number().min(0),
  extra_guest_fee: z.number().min(0),
});

const CreateSeasonalRateSchema = z.object({
  roomTypeId: z.string().min(1),
  name: z.string().min(2).max(120),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nightly_rate: z.number().min(0),
});

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only owner or admin can adjust pricing." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = UpdateRoomPriceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid price payload" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true, updated: parsed.data });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("room_types")
    .update({
      base_price: parsed.data.base_price,
      extra_guest_fee: parsed.data.extra_guest_fee,
    })
    .eq("id", parsed.data.roomTypeId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();
  return NextResponse.json({ roomType: data });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only owner or admin can add seasonal rates." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = CreateSeasonalRateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid seasonal rate payload" },
      { status: 400 }
    );
  }

  if (parsed.data.end_date < parsed.data.start_date) {
    return NextResponse.json(
      { error: "End date must be on or after start date." },
      { status: 400 }
    );
  }

  if (session.isDemoMode) {
    return NextResponse.json({
      seasonalRate: {
        id: `demo-sr-${Date.now()}`,
        room_type_id: parsed.data.roomTypeId,
        name: parsed.data.name,
        start_date: parsed.data.start_date,
        end_date: parsed.data.end_date,
        nightly_rate: parsed.data.nightly_rate,
        priority: 2,
      },
    });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("seasonal_rates")
    .insert({
      room_type_id: parsed.data.roomTypeId,
      name: parsed.data.name,
      start_date: parsed.data.start_date,
      end_date: parsed.data.end_date,
      nightly_rate: parsed.data.nightly_rate,
      priority: 2,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();
  return NextResponse.json({ seasonalRate: data });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("seasonal_rates")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
