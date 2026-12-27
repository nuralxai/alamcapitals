import { adminPost, go, signOut } from "@/lib/admin";

export const POST = (req: Request) => adminPost(req, async () => go("/admin", await signOut()));
