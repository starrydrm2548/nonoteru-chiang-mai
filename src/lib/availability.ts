import {
  MOCK_BRANCHES,
  MOCK_ROOM_TYPES,
  MOCK_SEASONAL_RATES,
} from "@/data/mockData";
import { calculateStayPrice, PriceBreakdown } from "@/lib/pricing";
import { createAdminClient } from "@/lib/supabase/server";
import { Branch, BranchSlug, RoomType, SeasonalRate, Unit } from "@/types/database";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id")
  );
}

export interface RoomAvailabilityResult {
  roomType: RoomType;
  availableUnits: Unit[];
  availableCount: number;
  pricing: PriceBreakdown;
}

export async function getBranchAvailability(params: {
  branchSlug: BranchSlug;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  depositPercent?: number;
}): Promise<{
  branch: Branch;
  rooms: RoomAvailabilityResult[];
  usingLiveDb: boolean;
}> {
  const { branchSlug, checkIn, checkOut, guestsCount, depositPercent = 100 } =
    params;

  if (!isSupabaseConfigured()) {
    const branch =
      MOCK_BRANCHES.find((b) => b.slug === branchSlug) || MOCK_BRANCHES[0];
    const rooms = MOCK_ROOM_TYPES.filter((r) => r.branch_id === branch.id).map(
      (room) => {
        const count = room.available_units_count ?? 2;
        const mockUnits: Unit[] = Array.from({ length: count }, (_, idx) => ({
          id: `${room.id}-unit-${idx + 1}`,
          room_type_id: room.id,
          unit_name: `${room.slug.toUpperCase()}-${idx + 1}`,
          housekeeping_status: "clean",
          is_active: true,
          ical_import_url_booking: null,
          ical_import_url_agoda: null,
        }));
        return {
          roomType: room,
          availableUnits: mockUnits,
          availableCount: mockUnits.length,
          pricing: calculateStayPrice({
            roomType: room,
            checkIn,
            checkOut,
            guestsCount: Math.min(guestsCount, room.max_guests),
            seasonalRates: MOCK_SEASONAL_RATES,
            depositPercent,
          }),
        };
      }
    );

    return { branch, rooms, usingLiveDb: false };
  }

  const supabase = createAdminClient();

  const { data: branchRow, error: branchError } = await supabase
    .from("branches")
    .select("*")
    .eq("slug", branchSlug)
    .single();

  if (branchError || !branchRow) {
    throw new Error(
      `Branch not found (${branchSlug}): ${branchError?.message || "no matching row"}`
    );
  }

  const mockBranchFallback =
    MOCK_BRANCHES.find((b) => b.slug === branchSlug) || MOCK_BRANCHES[0];

  const branch: Branch = {
    ...mockBranchFallback,
    id: branchRow.id,
    slug: branchRow.slug as BranchSlug,
    name_th: branchRow.name_th,
    name_en: branchRow.name_en,
    logo_url: branchRow.logo_url,
    address: branchRow.address,
    address_th: branchRow.address_th,
    address_en: branchRow.address_en,
    map_url: branchRow.map_url,
    badge_color: branchRow.badge_color,
    hero_image_url: branchRow.hero_image_url || mockBranchFallback.hero_image_url,
  };

  const { data: roomRows } = await supabase
    .from("room_types")
    .select("*")
    .eq("branch_id", branch.id)
    .order("sort_order", { ascending: true });

  const roomIds = (roomRows || []).map((r) => r.id);

  const [{ data: unitRows }, { data: seasonalRows }, { data: blockedRows }] =
    await Promise.all([
      supabase
        .from("units")
        .select("*")
        .in("room_type_id", roomIds.length > 0 ? roomIds : ["00000000-0000-0000-0000-000000000000"])
        .eq("is_active", true),
      supabase
        .from("seasonal_rates")
        .select("*")
        .in("room_type_id", roomIds.length > 0 ? roomIds : ["00000000-0000-0000-0000-000000000000"]),
      // Overlap check: start_date < checkOut AND end_date > checkIn
      supabase
        .from("blocked_dates")
        .select("unit_id")
        .lt("start_date", checkOut)
        .gt("end_date", checkIn),
    ]);

  const blockedUnitIds = new Set((blockedRows || []).map((b) => b.unit_id));

  const rooms: RoomAvailabilityResult[] = (roomRows || []).map((row) => {
    const mockFallbackRoom = MOCK_ROOM_TYPES.find((m) => m.slug === row.slug);
    const roomType: RoomType = {
      id: row.id,
      branch_id: row.branch_id,
      slug: row.slug,
      name_th: row.name_th,
      name_en: row.name_en,
      category: row.category,
      is_lower_bunk_only: row.is_lower_bunk_only,
      base_price: Number(row.base_price),
      extra_guest_fee: Number(row.extra_guest_fee),
      base_guests: row.base_guests,
      max_guests: row.max_guests,
      multi_night_discounts: row.multi_night_discounts || [],
      description: row.description,
      description_th: row.description_th,
      description_en: row.description_en,
      amenities_th: Array.isArray(row.amenities)
        ? row.amenities
        : mockFallbackRoom?.amenities_th || [],
      amenities_en: Array.isArray(row.amenities)
        ? row.amenities
        : mockFallbackRoom?.amenities_en || [],
      images:
        Array.isArray(row.images) && row.images.length > 0
          ? row.images
          : mockFallbackRoom?.images || [],
    };

    const availableUnits = (unitRows || [])
      .filter(
        (u) =>
          u.room_type_id === row.id &&
          u.housekeeping_status !== "maintenance" &&
          !blockedUnitIds.has(u.id)
      )
      .map((u) => ({
        id: u.id,
        room_type_id: u.room_type_id,
        unit_name: u.unit_name,
        housekeeping_status: u.housekeeping_status,
        is_active: u.is_active,
        ical_import_url_booking: u.ical_import_url_booking,
        ical_import_url_agoda: u.ical_import_url_agoda,
      }));

    const seasonalRates: SeasonalRate[] = (seasonalRows || []).map((sr) => ({
      id: sr.id,
      room_type_id: sr.room_type_id,
      name: sr.name,
      start_date: sr.start_date,
      end_date: sr.end_date,
      nightly_rate: Number(sr.nightly_rate),
      priority: sr.priority,
    }));

    return {
      roomType,
      availableUnits,
      availableCount: availableUnits.length,
      pricing: calculateStayPrice({
        roomType,
        checkIn,
        checkOut,
        guestsCount: Math.min(guestsCount, roomType.max_guests),
        seasonalRates,
        depositPercent,
      }),
    };
  });

  return { branch, rooms, usingLiveDb: true };
}
