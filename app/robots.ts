import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://everytimezones.com/sitemap.xml",
    host: "https://everytimezones.com",
  };
}
