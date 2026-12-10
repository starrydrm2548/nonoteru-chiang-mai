import { MOCK_BRANCHES, MOCK_GALLERY_ITEMS, MOCK_ROOM_TYPES } from "@/data/mockData";
import { getBranchAvailability, isSupabaseConfigured } from "@/lib/availability";
import { createAdminClient } from "@/lib/supabase/server";
import { Branch, BranchSlug, GalleryItem, RoomType } from "@/types/database";

function mockBranchData(branchSlug: BranchSlug) {
  const branch =
    MOCK_BRANCHES.find((b) => b.slug === branchSlug) || MOCK_BRANCHES[0];
  return {
    branch,
    rooms: MOCK_ROOM_TYPES.filter((r) => r.branch_id === branch.id),
  };
}

function isoDate(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

/**
 * Branch + room types for the public branch pages.
 * Reads live Supabase data (prices, room images set in /admin) and falls back
 * to mockData when Supabase is not configured or the query fails.
 */
export async function getPublicBranchData(
  branchSlug: BranchSlug
): Promise<{ branch: Branch; rooms: RoomType[] }> {
  if (!isSupabaseConfigured()) return mockBranchData(branchSlug);

  try {
    const { branch, rooms } = await getBranchAvailability({
      branchSlug,
      checkIn: isoDate(1),
      checkOut: isoDate(2),
      guestsCount: 1,
    });
    if (rooms.length === 0) return mockBranchData(branchSlug);
    return { branch, rooms: rooms.map((r) => r.roomType) };
  } catch (err) {
    console.error("getPublicBranchData fallback to mock:", err);
    return mockBranchData(branchSlug);
  }
}

/**
 * Gallery photos uploaded through /admin (gallery_items table).
 * Falls back to mockData when Supabase is not configured, fails, or is empty.
 */
export async function getPublicGalleryItems(): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) return MOCK_GALLERY_ITEMS;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select(
        "id, branch_slug, building_label_th, building_label_en, room_label_th, room_label_en, image_url, category, sort_order, created_at"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!data || data.length === 0) return MOCK_GALLERY_ITEMS;

    return data.map((row) => ({
      id: row.id,
      branch_slug: row.branch_slug as BranchSlug,
      building_label_th: row.building_label_th,
      building_label_en: row.building_label_en,
      room_label_th: row.room_label_th,
      room_label_en: row.room_label_en,
      image_url: row.image_url,
      category: row.category as GalleryItem["category"],
    }));
  } catch (err) {
    console.error("getPublicGalleryItems fallback to mock:", err);
    return MOCK_GALLERY_ITEMS;
  }
}
