import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://everytimezones.com";
  return ["", "/meetings", "/people", "/help", "/terms", "/privacy"].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: new Date("2026-12-14"),
    changeFrequency: path === "" ? "daily" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
