import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/klong-mae-kha", priority: 0.9 },
    { path: "/kamphaeng-din", priority: 0.9 },
    { path: "/gallery", priority: 0.6 },
    { path: "/facilities", priority: 0.6 },
    { path: "/contact", priority: 0.7 },
  ];
  return pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority,
  }));
}
