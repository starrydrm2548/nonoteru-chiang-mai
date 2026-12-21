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

    const totalPrice = Number(booking.total_price);
    const resolvedPaymentStatus =
      booking.deposit_percent < 100 && paidBaht < totalPrice
        ? "deposit_paid"
        : "paid";

    // 1. Update booking payment_status ('paid' or 'deposit_paid')
    const { error: updateError } = await supabase
      .from("bookings")
      .update({
        payment_status: resolvedPaymentStatus,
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

    // 2. Confirm the inventory hold taken at checkout (or create it for older sessions)
    const { data: existingHold } = await supabase
      .from("blocked_dates")
      .select("id")
      .eq("booking_id", booking.id)
      .maybeSingle();

    let overbooked = false;
    if (existingHold) {
      await supabase
        .from("blocked_dates")
        .update({ reason: `Direct Web Booking ${booking.booking_ref}` })
        .eq("id", existingHold.id);
    } else {
      const { error: blockError } = await supabase.from("blocked_dates").insert({
        unit_id: booking.unit_id,
        start_date: booking.check_in,
        end_date: booking.check_out,
        source: "direct_web",
        booking_id: booking.id,
        reason: `Direct Web Booking ${booking.booking_ref}`,
      });
      if (blockError) {
        // 23P01 = the unit is already taken for these dates (OTA or another booking).
        // The guest has paid, so staff must move them or refund: never fail silently.
        overbooked = blockError.code === "23P01";
        console.error("Inventory block insert failed:", blockError);
        await supabase
          .from("bookings")
          .update({
            notes: [booking.notes, "⚠️ OVERBOOKING: unit was taken before payment completed. Reassign or refund."]
              .filter(Boolean)
              .join("\n"),
          })
          .eq("id", booking.id);
      }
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

    if (overbooked) {
      // Hold the guest email until staff has a room for them; alert staff now.
      await sendLineAdminAlert(notificationPayload, { overbooked: true });
    } else {
      await Promise.allSettled([
        sendBookingConfirmationEmail(notificationPayload),
        sendLineAdminAlert(notificationPayload),
      ]);
    }
  } else if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const supabase = createAdminClient();
    const bookingId = session.metadata?.bookingId;

    const baseUpdate = supabase
      .from("bookings")
      .update({
        payment_status: "cancelled",
        booking_status: "cancelled",
      })
      .eq("payment_status", "pending");

    const { data: expiredRows, error: expireError } = bookingId
      ? await baseUpdate.eq("id", bookingId).select("id")
      : await baseUpdate.eq("stripe_session_id", session.id).select("id");

    if (expireError) {
      console.error("Failed to expire pending booking:", expireError);
    }

    // Release the inventory hold taken at checkout so the bed is sellable again
    const expiredIds = (expiredRows || []).map((row) => row.id);
    if (expiredIds.length > 0) {
      await supabase.from("blocked_dates").delete().in("booking_id", expiredIds);
    }
  }

  return NextResponse.json({ received: true });
}
