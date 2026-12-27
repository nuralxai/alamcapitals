import { adminPost, go, setPassword, verify } from "@/lib/admin";
import { addressOf, allow } from "@/lib/limit";

export const POST = (req: Request) => adminPost(req, async (user, field) => {
  const next = field("next");
  if (!allow(`password:${addressOf(req.headers)}`, 5, 15)) return go("/admin/password?say=wait");
  if (next.length < 12 || next.length > 200) return go("/admin/password?say=short");
  if (next !== field("again")) return go("/admin/password?say=differ");
  if (!(await verify(user, field("current")))) return go("/admin/password?say=wrong");
  await setPassword(next);
  return go("/admin?say=changed");
});
