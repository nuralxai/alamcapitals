import type { NextRequest } from "next/server";
import { chatUrl } from "@/lib/whatsapp";

/** Opens the company's WhatsApp chat with a message about the page the visitor came from. */
export function GET(req: NextRequest) {
  return new Response(null, { status: 307, headers: { Location: chatUrl(req.nextUrl.searchParams.get("about")), "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
