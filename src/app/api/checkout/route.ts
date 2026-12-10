import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBranchAvailability, isSupabaseConfigured } from "@/lib/availability";
import { getStripeClient } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { BranchSlug } from "@/types/database";
import { BOOKING_ENABLED } from "@/lib/features";

const CheckoutSchema = z.object({
  branchSlug: z.enum(["klong-mae-kha", "kamphaeng-din"]),
  roomTypeId: z.string().min(1),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guestsCount: z.number().int().min(1).max(10),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(6),
  paymentMode: z.enum(["full", "deposit"]).default("full"),
  depositPercent: z.number().int().min(10).max(100).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  if (!BOOKING_ENABLED) {
    return NextResponse.json({ error: "Online booking is currently disabled." }, { status: 404 });
  }
  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (input.checkOut <= input.checkIn) {
      return NextResponse.json(
        { error: "Check-out date must be after check-in date." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured() || !process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        {
          error:
            "Stripe or Supabase environment variables are not configured yet. Please check .env.local.",
        },
        { status: 503 }
      );
    }

    // Online bookings are always charged in full (deposit option removed)
    const depositPercent = 100;

    const availability = await getBranchAvailability({
      branchSlug: input.branchSlug as BranchSlug,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guestsCount: input.guestsCount,
      depositPercent,
    });

    const selectedRoomAvail = availability.rooms.find(
      (r) =>
        r.roomType.id === input.roomTypeId ||
        r.roomType.slug === input.roomTypeId
    );

    if (!selectedRoomAvail) {
      return NextResponse.json(
        { error: "Selected room type does not belong to this branch." },
        { status: 404 }
      );
    }

    if (input.guestsCount > selectedRoomAvail.roomType.max_guests) {
      return NextResponse.json(
        {
          error: `Maximum guests allowed for this room is ${selectedRoomAvail.roomType.max_guests}.`,
        },
        { status: 400 }
      );
    }

    const unitToBook = selectedRoomAvail.availableUnits[0];
    if (!unitToBook) {
      return NextResponse.json(
        { error: "No rooms/beds available for the selected dates." },
        { status: 409 }
      );
    }

    const pricing = selectedRoomAvail.pricing;
    if (pricing.nights <= 0 || pricing.depositAmount <= 0) {
      return NextResponse.json(
        { error: "Unable to calculate valid stay pricing." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: booking, error: insertError } = await supabase
      .from("bookings")
      .insert({
        branch_id: availability.branch.id,
        unit_id: unitToBook.id,
        guest_name: input.guestName.trim(),
        guest_email: input.guestEmail.trim(),
        guest_phone: input.guestPhone.trim(),
        guests_count: input.guestsCount,
        check_in: input.checkIn,
        check_out: input.checkOut,
        nightly_subtotal: pricing.nightlySubtotal,
        extra_guest_total: pricing.extraGuestNightsFee,
        discount_total: pricing.discountTotal,
        total_price: pricing.totalPrice,
        deposit_percent: pricing.depositPercent,
        deposit_amount: pricing.depositAmount,
        amount_paid: 0,
        payment_method: "stripe",
        payment_status: "pending",
        booking_status: "confirmed",
        source: "direct_web",
        notes: input.notes || null,
      })
      .select("id, booking_ref")
      .single();

    if (insertError || !booking) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to create pending booking." },
        { status: 500 }
      );
    }

    const stripe = getStripeClient();
    const rawSiteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin
    ).trim();
    const siteUrl = (
      /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`
    ).replace(/\/+$/, "");

    const chargeLabel =
      pricing.depositPercent < 100
        ? `Deposit (${pricing.depositPercent}%) - ${availability.branch.name_en}: ${selectedRoomAvail.roomType.name_en}`
        : `${availability.branch.name_en}: ${selectedRoomAvail.roomType.name_en}`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Unpaid checkouts expire after ~30 min (Stripe minimum) so pending rows clear fast
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      // Supports Visa, Mastercard, Amex, and Apple Pay (when domain is enabled in Stripe)
      payment_method_types: ["card"],
      customer_email: input.guestEmail.trim(),
      line_items: [
        {
          price_data: {
            currency: "thb",
            unit_amount: Math.round(pricing.depositAmount * 100),
            product_data: {
              name: chargeLabel,
              description: `${input.checkIn} to ${input.checkOut} (${pricing.nights} nights) · Unit ${unitToBook.unit_name} · Ref ${booking.booking_ref}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId: booking.id,
        bookingRef: booking.booking_ref,
        branchId: availability.branch.id,
        branchSlug: availability.branch.slug,
        unitId: unitToBook.id,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
      },
      success_url: `${siteUrl}/book/success?session_id={CHECKOUT_SESSION_ID}&ref=${encodeURIComponent(
        booking.booking_ref
      )}`,
      cancel_url: `${siteUrl}/book?branch=${availability.branch.slug}&cancelled=1`,
    });

    await supabase
      .from("bookings")
      .update({ stripe_session_id: session.id })
      .eq("id", booking.id);

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      bookingRef: booking.booking_ref,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Checkout session creation failed";
    console.error("Checkout API error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
