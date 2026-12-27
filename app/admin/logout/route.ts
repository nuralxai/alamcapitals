import { go, signOut, stagePost } from "@/lib/admin";

export const POST = (req: Request) => stagePost(req, ["password", "enrol", "codes", "code", "full"], async () => go("/admin", await signOut()));
