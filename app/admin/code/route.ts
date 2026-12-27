import { checkCode, enrol, go, signIn, stagePost } from "@/lib/admin";
import { allow, forget } from "@/lib/limit";

/** The code from the authenticator app: the first one finishes the setup, later ones finish a sign-in. */
export const POST = (req: Request) => stagePost(req, ["enrol", "code"], async ({ user, stage, session }, field) => {
  const code = field("code");
  if (stage === "enrol") {
    const codes = await enrol(user, session, code.replace(/\s/g, ""));
    return codes ? go("/admin", signIn(user, true, codes)) : go("/admin?say=code");
  }
  // Five tries per user in 15 minutes, from whatever address: only someone who has the password gets here.
  const key = `code:${user}`;
  if (!allow(key, 5, 15)) return go("/admin?say=wait");
  const by = await checkCode(user, code);
  if (!by) return go("/admin?say=code");
  forget(key);
  return go(by === "app" ? "/admin" : "/admin/password?say=recovery", signIn(user, true));
});
