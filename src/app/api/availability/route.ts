import { NextRequest, NextResponse } from "next/server";
import { getBranchAvailability } from "@/lib/availability";
import { BranchSlug } from "@/types/database";
import { BOOKING_ENABLED } from "@/lib/features";

export async function GET(request: NextRequest) {
  if (!BOOKING_ENABLED) {
    return NextResponse.json({ error: "Online booking is currently disabled." }, { status: 404 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const branchParam = searchParams.get("branch") || "klong-mae-kha";
    const branchSlug: BranchSlug =
      branchParam === "kamphaeng-din" ? "kamphaeng-din" : "klong-mae-kha";

    const today = new Date();
    const defaultIn = new Date(today.getTime() + 86400000)
      .toISOString()
      .split("T")[0];
    const defaultOut = new Date(today.getTime() + 86400000 * 3)
      .toISOString()
      .split("T")[0];

    const checkIn = searchParams.get("checkIn") || defaultIn;
    const checkOut = searchParams.get("checkOut") || defaultOut;
    const guestsCount = Math.max(1, Number(searchParams.get("guests") || 1));
    const depositPercent = Number(
      searchParams.get("depositPercent") ||
        process.env.NEXT_PUBLIC_DEFAULT_DEPOSIT_PERCENT ||
        100
    );

    if (checkOut <= checkIn) {
      return NextResponse.json(
        { error: "Check-out date must be after check-in date." },
        { status: 400 }
      );
    }

    const result = await getBranchAvailability({
      branchSlug,
      checkIn,
      checkOut,
      guestsCount,
      depositPercent,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch availability";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
