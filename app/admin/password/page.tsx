import { redirect } from "next/navigation";
import AdminBar, { Say } from "@/components/AdminBar";
import { NewPassword } from "@/components/AdminSteps";
import { visitor } from "@/lib/admin";

export default async function Security({ searchParams }: { searchParams: Promise<{ say?: string | string[] }> }) {
  const at = await visitor(), { say } = await searchParams;
  if (at?.stage !== "full") redirect("/admin");
  return (
    <>
      <AdminBar />
      <main id="main" className="login">
        <h1>Password and authenticator</h1>
        <Say code={typeof say === "string" ? say : undefined} />
        <form action="/admin/password/save" method="post">
          <h2>Change password</h2>
          <input type="hidden" name="user" autoComplete="username" value={at.user} />
          <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
          <NewPassword />
          <button className="main">Change password</button>
        </form>
        {at.old ? null : <form className="more" action="/admin/authenticator" method="post">
          <h2>Authenticator app</h2>
          <p>You have {at.left} unused recovery {at.left === 1 ? "code" : "codes"}. For a new phone or new recovery codes, set the app up again. The current app and codes work until the new setup is finished.</p>
          <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
          <button>Set up again</button>
        </form>}
      </main>
    </>
  );
}
