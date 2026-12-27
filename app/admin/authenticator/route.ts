import { go, newAuthenticator, stagePost, verify } from "@/lib/admin";
import { addressOf, allow } from "@/lib/limit";

/** Starts a new authenticator setup, leaves it again, or puts away the recovery codes once they are saved. */
export const POST = (req: Request) => stagePost(req, ["full", "enrol", "codes"], async ({ user, stage, session, old, renewing }, field) => {
  if (stage === "codes") { delete session.codes; return go("/admin?say=ready"); }
  if (stage === "enrol") { if (renewing) delete session.secret; return go("/admin"); }
  if (old) return go("/admin");
  if (!allow(`password:${addressOf(req.headers)}`, 5, 15)) return go("/admin/password?say=wait");
  if (!(await verify(user, field("current")))) return go("/admin/password?say=current");
  newAuthenticator(session);
  return go("/admin");
});
