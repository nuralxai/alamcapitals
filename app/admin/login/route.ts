import { go, sameSite, signIn, verify } from "@/lib/admin";
import { addressOf, allow, forget } from "@/lib/limit";

/** Five tries per address in 15 minutes. The right password leads to the next step, not straight in. */
export async function POST(req: Request) {
  if (!sameSite(req.headers)) return new Response("This form was not sent from the admin area.", { status: 403 });
  const key = `login:${addressOf(req.headers)}`;
  if (!allow(key, 5, 15)) return go("/admin?say=wait");
  const form = await req.formData().catch(() => null), text = (name: string) => { const v = form?.get(name); return typeof v === "string" ? v : ""; };
  const user = await verify(text("user").trim(), text("password"));
  if (!user) return go("/admin?say=wrong");
  forget(key);
  return go("/admin", signIn(user));
}
