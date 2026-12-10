import React from "react";
import { GalleryView } from "@/components/GalleryView";
import { getPublicGalleryItems } from "@/lib/publicData";

// Re-read photos uploaded via /admin at most once a minute
export const revalidate = 60;

export default async function GalleryPage() {
  const items = await getPublicGalleryItems();
  return <GalleryView items={items} />;
}
