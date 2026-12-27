import type { NextRequest } from "next/server";
import { sameSite } from "@/lib/admin";
import { alertAbout } from "@/lib/alerts";
import { offerOpen } from "@/lib/content";
import { addressOf, allow } from "@/lib/limit";
import { check } from "@/lib/registration";
import { register } from "@/lib/registry";
import { registrationUrl } from "@/lib/whatsapp";

/** Saves a registration, then turns it into a WhatsApp message for the visitor to send. */
export async function POST(req: NextRequest) {
  if (!offerOpen) return new Response("Registration is not open.", { status: 404 });
  if (!sameSite(req.headers)) return new Response("Please register at /investors.", { status: 403 });
  const form = await req.formData().catch(() => null);
  const field = (f: string) => { const v = form?.get(f); return typeof v === "string" ? v : ""; };
  const r = check(field);
  // The browser checks the form first, so only a visitor without JavaScript comes back here.
  let to = "/investors#register";
  if (r.ok) {
    let ref: string | undefined;
    // Whatever happens to the saved copy, the visitor still gets the WhatsApp message. The log never holds their details.
    if (field("leave_empty")) console.error("registration not saved: filled in by a program");
    else if (!allow(`register:${addressOf(req.headers)}`, 20, 60)) console.error("registration not saved: too many from one address");
    else {
      let fresh = false;
      try { ({ id: ref, fresh } = register(r.data)); } catch (e) { console.error("registration not saved:", (e as Error).message); }
      if (ref && fresh) try { alertAbout(ref); } catch (e) { console.error("registration saved, alert not queued:", (e as Error).message); }
    }
    to = registrationUrl(r.data, ref);
  }
  return new Response(null, { status: 303, headers: { Location: to, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
