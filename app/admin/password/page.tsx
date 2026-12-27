import { redirect } from "next/navigation";
import AdminBar, { Say } from "@/components/AdminBar";
import { admin } from "@/lib/admin";

export default async function Password({ searchParams }: { searchParams: Promise<{ say?: string | string[] }> }) {
  const user = await admin(), { say } = await searchParams;
  if (!user) redirect("/admin");
  return (
    <>
      <AdminBar />
      <main id="main" className="login">
        <h1>Change password</h1>
        <Say code={say === "wrong" ? undefined : typeof say === "string" ? say : undefined} />
        {say === "wrong" ? <p className="say" role="status">The current password is not right.</p> : null}
        <form action="/admin/password/save" method="post">
          <input type="hidden" name="user" autoComplete="username" value={user} />
          <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
          <label>New password<input name="next" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /><small>At least 12 characters.</small></label>
          <label>New password again<input name="again" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /></label>
          <button className="main">Change password</button>
        </form>
      </main>
    </>
  );
}
