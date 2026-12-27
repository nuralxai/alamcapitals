import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

// The date of the last build is the date of the last change to the pages.
const changed = new Date();
export default function sitemap(): MetadataRoute.Sitemap {
  return site.nav.map((n) => ({
    url: site.origin + (n.href === "/" ? "" : n.href), lastModified: changed, changeFrequency: "monthly",
    priority: n.href === "/" ? 1 : n.href === "/contact-us" ? 0.6 : 0.8,
    images: [site.origin + "/logo.png"],
  }));
}
