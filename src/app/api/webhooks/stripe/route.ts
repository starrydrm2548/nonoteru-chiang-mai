import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import {
  sendBookingConfirmationEmail,
  sendLineAdminAlert,
} from "@/lib/notifications";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");

  if (!webhookSecret || !signature) {
    return NextResponse.json(
      { error: "Missing Stripe webhook signature or secret." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Webhook signature verification failed";
    console.error("Stripe webhook signature error:", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.expired") {
    // Customer closed / abandoned the Stripe page: release the pending booking
    const session = event.data.object as Stripe.Checkout.Session;
    const supabase = createAdminClient();
    const bookingId = session.metadata?.bookingId;

    const update = supabase
      .from("bookings")
      .update({ payment_status: "cancelled", booking_status: "cancelled" })
      .eq("payment_status", "pending");

    const { error: expireError } = bookingId
      ? await update.eq("id", bookingId)
      : await update.eq("stripe_session_id", session.id);

    if (expireError) {
      console.error("Failed to cancel expired booking:", session.id, expireError);
      return NextResponse.json(
        { error: "Failed to cancel expired booking." },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true, expired: true });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") {
      return NextResponse.json({ received: true, skipped: "unpaid" });
    }

    const supabase = createAdminClient();
    const bookingId = session.metadata?.bookingId;

    const query = supabase
      .from("bookings")
      .select(
        `
        *,
        branches (*),
        units (
          id,
          unit_name,
          room_types (name_th, name_en)
        )
      `
      );

    const { data: booking, error: fetchError } = bookingId
      ? await query.eq("id", bookingId).single()
      : await query.eq("stripe_session_id", session.id).single();

    if (fetchError || !booking) {
      console.error("Booking not found for Stripe session:", session.id, fetchError);
      return NextResponse.json(
        { error: "Booking record not found." },
        { status: 404 }
      );
    }

    // Idempotency guard
    if (
      booking.payment_status === "paid" ||
      booking.payment_status === "deposit_paid"
    ) {
      return NextResponse.json({ received: true, alreadyProcessed: true });
    }

    const paidBaht = session.amount_total
      ? Math.round(session.amount_total / 100)
      : Number(booking.deposit_amount || booking.total_price);

    // 1. Update booking status: 'deposit_paid' if only a deposit was charged
    const isDeposit =
      Number(booking.deposit_percent) < 100 &&
      paidBaht < Number(booking.total_price);
    const newPaymentStatus = isDeposit ? "deposit_paid" : "paid";

    const { error: updateError } = await supabase
      .from("bookings")
      .update({
        payment_status: newPaymentStatus,
        amount_paid: paidBaht,
        booking_status: "confirmed",
        stripe_session_id: session.id,
      })
      .eq("id", booking.id);

    if (updateError) {
      console.error("Failed to update booking payment_status:", updateError);
      return NextResponse.json(
        { error: "Failed to update booking status." },
        { status: 500 }
      );
    }

    // 2. Deduct unit/bed inventory in blocked_dates immediately
    const { error: blockError } = await supabase.from("blocked_dates").insert({
      unit_id: booking.unit_id,
      start_date: booking.check_in,
      end_date: booking.check_out,
      source: "direct_web",
      booking_id: booking.id,
      reason: `Direct Web Booking ${booking.booking_ref}`,
    });

    if (blockError && blockError.code !== "23505") {
      console.error("Inventory block insert warning:", blockError);
    }

    // 3. Dispatch Resend Confirmation Email + LINE Admin Alert
    const branch = booking.branches as {
      slug: string;
      name_th: string;
      name_en: string;
      address_th: string;
      address: string;
      map_url: string;
      logo_url: string;
      badge_color: string;
    };
    const unit = booking.units as {
      unit_name: string;
      room_types: { name_th: string; name_en: string };
    };

    const notificationPayload = {
      bookingRef: booking.booking_ref,
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone,
      branchSlug: branch?.slug || "klong-mae-kha",
      branchNameTh: branch?.name_th || "NONOTERU CHIANG MAI",
      branchNameEn: branch?.name_en || "NONOTERU CHIANG MAI",
      branchAddress: branch?.address_th || branch?.address || "",
      branchMapUrl: branch?.map_url || "https://maps.google.com",
      branchLogoUrl: branch?.logo_url || "/images/logos/main.svg",
      branchColor: branch?.badge_color || "#1E4D3B",
      roomNameTh: unit?.room_types?.name_th || "",
      roomNameEn: unit?.room_types?.name_en || "",
      unitName: unit?.unit_name || "",
      checkIn: booking.check_in,
      checkOut: booking.check_out,
      guestsCount: booking.guests_count,
      totalPrice: Number(booking.total_price),
      amountPaid: paidBaht,
      depositPercent: booking.deposit_percent,
      source: "direct_web (Stripe)",
    };

    await Promise.allSettled([
      sendBookingConfirmationEmail(notificationPayload),
      sendLineAdminAlert(notificationPayload),
    ]);
  }

  return NextResponse.json({ received: true });
}
