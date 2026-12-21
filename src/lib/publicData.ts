import { createClient } from "@supabase/supabase-js";
import {
  MOCK_BRANCHES,
  MOCK_GALLERY_ITEMS,
  MOCK_ROOM_TYPES,
} from "@/data/mockData";
import { Branch, BranchSlug, GalleryItem, RoomType } from "@/types/database";

export function isPublicSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && !url.includes("your-project-id"));
}

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // If the database is slow or paused, fall back to the built-in data quickly
      // instead of leaving the visitor on a blank loading page.
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, signal: AbortSignal.timeout(4000) }),
      },
    }
  );
}

export async function getPublicBranchData(
  branchSlug: BranchSlug
): Promise<{ branch: Branch; rooms: RoomType[] }> {
  const fallbackBranch =
    MOCK_BRANCHES.find((b) => b.slug === branchSlug) || MOCK_BRANCHES[0];
  const fallbackRooms = MOCK_ROOM_TYPES.filter(
    (r) => r.branch_id === fallbackBranch.id && r.available_units_count !== 0
  );

  if (!isPublicSupabaseConfigured()) {
    return { branch: fallbackBranch, rooms: fallbackRooms };
  }

  try {
    const supabase = getPublicClient();
    const { data: branchRow, error: branchError } = await supabase
      .from("branches")
      .select("*")
      .eq("slug", branchSlug)
      .single();

    if (branchError || !branchRow) {
      return { branch: fallbackBranch, rooms: fallbackRooms };
    }

    const branch: Branch = {
      ...fallbackBranch,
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
      hero_image_url: branchRow.hero_image_url || fallbackBranch.hero_image_url,
    };

    const { data: roomRows, error: roomsError } = await supabase
      .from("room_types")
      .select("*")
      .eq("branch_id", branch.id)
      .order("sort_order", { ascending: true });

    if (roomsError || !roomRows || roomRows.length === 0) {
      return { branch, rooms: fallbackRooms };
    }

    const rooms: RoomType[] = roomRows.map((row) => {
      const mockFallbackRoom = MOCK_ROOM_TYPES.find((m) => m.slug === row.slug);
      const dbAmenities = Array.isArray(row.amenities) ? row.amenities : [];

      return {
        id: row.id,
        branch_id: row.branch_id,
        slug: row.slug,
        name_th: row.name_th,
        name_en: row.name_en,
        category: row.category,
        is_lower_bunk_only: Boolean(row.is_lower_bunk_only),
        base_price: Number(row.base_price),
        extra_guest_fee: Number(row.extra_guest_fee),
        base_guests: row.base_guests,
        max_guests: row.max_guests,
        multi_night_discounts: row.multi_night_discounts || [],
        description: row.description,
        description_th: row.description_th,
        description_en: row.description_en,
        amenities_th:
          mockFallbackRoom?.amenities_th && mockFallbackRoom.amenities_th.length > 0
            ? mockFallbackRoom.amenities_th
            : dbAmenities,
        amenities_en:
          mockFallbackRoom?.amenities_en && mockFallbackRoom.amenities_en.length > 0
            ? mockFallbackRoom.amenities_en
            : dbAmenities,
        images:
          Array.isArray(row.images) && row.images.length > 0
            ? row.images
            : mockFallbackRoom?.images || [],
      };
    });

    // Hide room types whose units are all switched off (e.g. a room the branch no longer offers).
    const { data: unitRows, error: unitsError } = await supabase
      .from("units")
      .select("room_type_id, is_active")
      .in(
        "room_type_id",
        rooms.map((r) => r.id)
      );
    if (!unitsError && unitRows && unitRows.length > 0) {
      const activeTypes = new Set(
        unitRows.filter((u) => u.is_active).map((u) => u.room_type_id)
      );
      return { branch, rooms: rooms.filter((r) => activeTypes.has(r.id)) };
    }

    return { branch, rooms };
  } catch {
    return { branch: fallbackBranch, rooms: fallbackRooms };
  }
}

export async function getPublicGalleryItems(): Promise<GalleryItem[]> {
  if (!isPublicSupabaseConfigured()) {
    return MOCK_GALLERY_ITEMS;
  }

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return MOCK_GALLERY_ITEMS;
    }

    return data.map((row) => ({
      id: row.id,
      branch_slug: (row.branch_slug === "kamphaeng-din"
        ? "kamphaeng-din"
        : "klong-mae-kha") as BranchSlug,
      building_label_th: row.building_label_th,
      building_label_en: row.building_label_en,
      room_label_th: row.room_label_th,
      room_label_en: row.room_label_en,
      image_url: row.image_url,
      category: (["exterior", "room", "lounge"].includes(row.category)
        ? row.category
        : "room") as GalleryItem["category"],
    }));
  } catch {
    return MOCK_GALLERY_ITEMS;
  }
}
