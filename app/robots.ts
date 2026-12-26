import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

/** Search engines and AI assistants may read every page. Only the WhatsApp forwarding address is kept out. */
const BOTS = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "DuckDuckBot", "CCBot", "Bytespider", "Amazonbot", "meta-externalagent"];
export default function robots(): MetadataRoute.Robots {
  if (process.env.NOINDEX === "1") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/whatsapp" }, { userAgent: BOTS, allow: "/", disallow: "/whatsapp" }], sitemap: `${site.origin}/sitemap.xml`, host: site.origin };
}
