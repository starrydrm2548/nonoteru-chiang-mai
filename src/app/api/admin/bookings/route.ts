import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";

const ManualBookingSchema = z.object({
  branchId: z.string().min(1),
  unitId: z.string().min(1),
  guestName: z.string().min(1),
  guestPhone: z.string().min(3),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestsCount: z.number().int().min(1).max(10),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  totalPrice: z.number().min(0),
  amountPaid: z.number().min(0),
  paymentMethod: z.enum(["cash", "bank_transfer", "credit_card_pos", "stripe"]),
  paymentStatus: z.enum(["pending", "deposit_paid", "paid"]),
  source: z.enum(["walk_in", "line", "whatsapp", "direct_web"]),
  notes: z.string().max(500).optional(),
});

const UpdateBookingSchema = z.object({
  id: z.string().min(1),
  booking_status: z
    .enum(["confirmed", "checked_in", "checked_out", "cancelled"])
    .optional(),
  payment_status: z
    .enum(["pending", "deposit_paid", "paid", "refunded", "cancelled"])
    .optional(),
  amount_paid: z.number().min(0).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = ManualBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid booking payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  if (input.checkOut <= input.checkIn) {
    return NextResponse.json(
      { error: "Check-out must be after check-in." },
      { status: 400 }
    );
  }

  if (session.isDemoMode) {
    return NextResponse.json({
      booking: {
        id: `demo-${Date.now()}`,
        booking_ref: `NNT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        branch_id: input.branchId,
        unit_id: input.unitId,
        guest_name: input.guestName,
        guest_phone: input.guestPhone,
        guest_email: input.guestEmail || null,
        guests_count: input.guestsCount,
        check_in: input.checkIn,
        check_out: input.checkOut,
        total_price: input.totalPrice,
        amount_paid: input.amountPaid,
        deposit_percent: 100,
        payment_method: input.paymentMethod,
        payment_status: input.paymentStatus,
        booking_status: "confirmed",
        source: input.source,
        notes: input.notes || null,
        created_at: new Date().toISOString(),
      },
    });
  }

  const supabase = createAdminClient();

  // Check overlapping blocked dates first
  const { data: overlaps } = await supabase
    .from("blocked_dates")
    .select("id")
    .eq("unit_id", input.unitId)
    .lt("start_date", input.checkOut)
    .gt("end_date", input.checkIn);

  if (overlaps && overlaps.length > 0) {
    return NextResponse.json(
      { error: "Selected unit/bed is already occupied on those dates." },
      { status: 409 }
    );
  }

  const depositPercent =
    input.totalPrice > 0
      ? Math.min(100, Math.round((input.amountPaid / input.totalPrice) * 100))
      : 100;

  const { data: booking, error: insertErr } = await supabase
    .from("bookings")
    .insert({
      branch_id: input.branchId,
      unit_id: input.unitId,
      guest_name: input.guestName,
      guest_phone: input.guestPhone,
      guest_email: input.guestEmail || null,
      guests_count: input.guestsCount,
      check_in: input.checkIn,
      check_out: input.checkOut,
      nightly_subtotal: input.totalPrice,
      total_price: input.totalPrice,
      deposit_percent: Math.max(1, depositPercent),
      deposit_amount: input.amountPaid,
      amount_paid: input.amountPaid,
      payment_method: input.paymentMethod,
      payment_status: input.paymentStatus,
      booking_status: "confirmed",
      source: input.source,
      notes: input.notes || null,
    })
    .select("*")
    .single();

  if (insertErr || !booking) {
    return NextResponse.json(
      { error: insertErr?.message || "Failed to create booking" },
      { status: 500 }
    );
  }

  const { error: blockErr } = await supabase.from("blocked_dates").insert({
    unit_id: input.unitId,
    start_date: input.checkIn,
    end_date: input.checkOut,
    source: input.source,
    booking_id: booking.id,
    reason: `${booking.booking_ref} - ${input.guestName}`,
  });

  if (blockErr) {
    await supabase.from("bookings").delete().eq("id", booking.id);
    return NextResponse.json(
      { error: "Date conflict occurred while blocking inventory." },
      { status: 409 }
    );
  }

  return NextResponse.json({ booking });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = UpdateBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload" },
      { status: 400 }
    );
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true, updated: parsed.data });
  }

  const supabase = createAdminClient();
  const { id, ...updates } = parsed.data;

  const { data, error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // If cancelled, release the blocked_dates row so stock returns immediately
  if (updates.booking_status === "cancelled") {
    await supabase.from("blocked_dates").delete().eq("booking_id", id);
  }

  return NextResponse.json({ booking: data });
}
