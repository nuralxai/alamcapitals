import { adminPost, go } from "@/lib/admin";
import { change, isStatus } from "@/lib/registry";

export const POST = (req: Request) => adminPost(req, (user, field) => {
  const id = field("id"), status = field("status"), amount = field("allocated").trim();
  if (!isStatus(status)) return new Response("Unknown status.", { status: 400 });
  const refused = change(id, user, { status, allocated: /^\d+$/.test(amount) ? Number(amount) : 0, note: field("note").replace(/\r\n/g, "\n").trim().slice(0, 2000) });
  return go(refused === "missing" ? "/admin?say=missing" : `/admin/${encodeURIComponent(id)}?say=${refused ?? "saved"}`);
});
