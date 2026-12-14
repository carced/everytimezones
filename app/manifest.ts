import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Every Time Zones",
    short_name: "Time Zones",
    description: "Visual time zone converter and meeting time finder.",
    start_url: "/",
    display: "standalone",
    background_color: "#111414",
    theme_color: "#1e054d",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
