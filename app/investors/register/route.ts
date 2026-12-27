import type { NextRequest } from "next/server";
import { check } from "@/lib/registration";
import { offerOpen } from "@/lib/content";
import { registrationUrl } from "@/lib/whatsapp";

/** Turns a registration into a WhatsApp message for the visitor to send. Nothing is stored or logged. */
export async function POST(req: NextRequest) {
  if (!offerOpen) return new Response("Registration is not open.", { status: 404 });
  const form = await req.formData().catch(() => null);
  const r = check((f) => { const v = form?.get(f); return typeof v === "string" ? v : ""; });
  // The browser checks the form first, so only a visitor without JavaScript comes back here.
  return new Response(null, { status: 303, headers: { Location: r.ok ? registrationUrl(r.data) : "/investors#register", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
