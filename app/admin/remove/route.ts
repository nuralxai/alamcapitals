import { adminPost, go } from "@/lib/admin";
import { remove } from "@/lib/registry";

export const POST = (req: Request) => adminPost(req, (_, field) => {
  const id = field("id");
  if (field("sure") !== "yes") return go(`/admin/${encodeURIComponent(id)}?say=sure`);
  remove(id);
  return go("/admin?say=removed");
});
