import { go, setPassword, signIn, stagePost, verify, weak } from "@/lib/admin";
import { addressOf, allow } from "@/lib/limit";

/** Sets a new password, either in place of the temporary one during the first sign-in or later from the password page. */
export const POST = (req: Request) => stagePost(req, ["password", "full"], async ({ user, stage }, field) => {
  const first = stage === "password", back = (say: string) => go(`${first ? "/admin" : "/admin/password"}?say=${say}`), next = field("next"), poor = weak(next);
  if (poor) return back(poor);
  if (next !== field("again")) return back("differ");
  if (!allow(`password:${addressOf(req.headers)}`, 5, 15)) return back("wait");
  if (!first && (await verify(user, field("current"))) === null) return back("current");
  if (await verify(user, next)) return back("same");
  await setPassword(user, next);
  return first ? go("/admin", signIn(user)) : go("/admin?say=changed");
});
