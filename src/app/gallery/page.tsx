import React from "react";
import { GalleryClient } from "@/components/GalleryClient";
import { getPublicGalleryItems } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getPublicGalleryItems();
  return <GalleryClient items={items} />;
}
