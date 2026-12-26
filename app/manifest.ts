import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name, short_name: "ALAM", description: site.summary, start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#04170c",
    icons: [
      { src: "/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
