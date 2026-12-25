import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  return site.nav.map((n) => ({ url: site.origin + (n.href === "/" ? "" : n.href), changeFrequency: "monthly", priority: n.href === "/" ? 1 : 0.8 }));
}
