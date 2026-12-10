import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isOwnerOrAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";

function revalidatePublicPages() {
  revalidatePath("/klong-mae-kha");
  revalidatePath("/kamphaeng-din");
  revalidatePath("/gallery");
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only owner or admin can upload media." },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const branchId = String(formData.get("branchId") || "");
  const branchSlug = String(formData.get("branchSlug") || "klong-mae-kha");
  const buildingLabelTh = String(formData.get("buildingLabelTh") || "");
  const buildingLabelEn = String(formData.get("buildingLabelEn") || "");
  const roomLabelTh = String(formData.get("roomLabelTh") || "");
  const roomLabelEn = String(formData.get("roomLabelEn") || "");
  const category = String(formData.get("category") || "room");
  const attachRoomTypeId = String(formData.get("attachRoomTypeId") || "");

  if (!file || !branchId) {
    return NextResponse.json(
      { error: "Missing image file or branch." },
      { status: 400 }
    );
  }

  if (session.isDemoMode) {
    return NextResponse.json({
      galleryItem: {
        id: `demo-gal-${Date.now()}`,
        branch_id: branchId,
        branch_slug: branchSlug,
        building_label_th: buildingLabelTh || "สาขา (Demo)",
        building_label_en: buildingLabelEn || "Branch (Demo)",
        room_label_th: roomLabelTh || file.name,
        room_label_en: roomLabelEn || file.name,
        image_url:
          "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80",
        category,
      },
    });
  }

  const supabase = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "avif"].includes(ext)
    ? ext
    : "jpg";
  const storagePath = `${branchSlug}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${safeExt}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("hotel-media")
    .upload(storagePath, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Storage upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("hotel-media").getPublicUrl(storagePath);

  const { data: galleryItem, error: dbErr } = await supabase
    .from("gallery_items")
    .insert({
      branch_id: branchId,
      branch_slug: branchSlug,
      building_label_th: buildingLabelTh || branchSlug,
      building_label_en: buildingLabelEn || branchSlug,
      room_label_th: roomLabelTh || "ห้องพัก",
      room_label_en: roomLabelEn || "Room Photo",
      image_url: publicUrl,
      storage_path: storagePath,
      category: ["exterior", "room", "lounge"].includes(category)
        ? category
        : "room",
    })
    .select("*")
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  // Optionally append image directly to room_types.images
  if (attachRoomTypeId) {
    const { data: rt } = await supabase
      .from("room_types")
      .select("images")
      .eq("id", attachRoomTypeId)
      .single();

    if (rt) {
      const nextImages = [...(rt.images || []), publicUrl];
      await supabase
        .from("room_types")
        .update({ images: nextImages })
        .eq("id", attachRoomTypeId);
    }
  }

  revalidatePublicPages();
  return NextResponse.json({ galleryItem, publicUrl });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing media id" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({ ok: true });
  }

  const supabase = createAdminClient();
  const { data: item } = await supabase
    .from("gallery_items")
    .select("storage_path")
    .eq("id", id)
    .single();

  if (item?.storage_path) {
    await supabase.storage.from("hotel-media").remove([item.storage_path]);
  }

  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
