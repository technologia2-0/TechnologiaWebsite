import type { MetadataRoute } from "next";
import { CORE_EIGHT_EVENTS_SEED } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://technologia.edu";
  const staticRoutes = [
    "",
    "/about",
    "/events",
    "/departments",
    "/committee",
    "/sponsors",
    "/gallery",
    "/schedule",
    "/announcements",
    "/results",
    "/leaderboard",
    "/verify-certificate",
    "/contact",
    "/login",
    "/register",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  for (const ev of CORE_EIGHT_EVENTS_SEED) {
    entries.push({
      url: `${baseUrl}/events/${ev.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  return entries;
}
