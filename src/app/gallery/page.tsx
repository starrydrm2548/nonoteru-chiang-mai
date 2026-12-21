import React from "react";
import { GalleryClient } from "@/components/GalleryClient";
import { getPublicGalleryItems } from "@/lib/publicData";

// Cache the page and refresh it in the background at most every 5 minutes.
// Admin price/photo changes still refresh it right away via revalidatePath.
export const revalidate = 300;

export default async function GalleryPage() {
  const items = await getPublicGalleryItems();
  return <GalleryClient items={items} />;
}
