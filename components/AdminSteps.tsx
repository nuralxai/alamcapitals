import qrcode from "qrcode-generator";
import { Say } from "@/components/AdminBar";
import { pending, type visitor } from "@/lib/admin";
import { otpauth } from "@/lib/totp";

const APP = "ALAM admin";

/** The two boxes for a new password. */
export function NewPassword() {
  return (
    <>
      <label>New password<input name="next" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /><small>At least 12 characters. Three or four unrelated words work well.</small></label>
      <label>New password again<input name="again" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /></label>
    </>
  );
}

function Qr({ text }: { text: string }) {
  const qr = qrcode(0, "M");
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), all = [...Array(n).keys()];
  const d = all.flatMap((y) => all.filter((x) => qr.isDark(y, x)).map((x) => `M${x} ${y}h1v1h-1z`)).join("");
  return <svg className="qr" viewBox={`-4 -4 ${n + 8} ${n + 8}`} role="img" aria-label="QR code for the authenticator app" shapeRendering="crispEdges"><path fill="#fff" d={`M-4 -4h${n + 8}v${n + 8}h-${n + 8}z`} /><path d={d} /></svg>;
}

/** What stands between the right password and the admin area: a new password, the authenticator setup, its recovery codes, or a code. */
export default function AdminSteps({ at, say }: { at: NonNullable<Awaited<ReturnType<typeof visitor>>>; say?: string }) {
  const { user, stage, session, renewing } = at, secret = stage === "enrol" ? pending(session) : "";
  return (
    <main id="main" className="login">
      {stage === "password" ? <>
        <h1>Choose your own password</h1>
        <Say code={say} />
        <form action="/admin/password/save" method="post">
          <p>You signed in with a temporary password. It stops working as soon as you save a new one.</p>
          <input type="hidden" name="user" autoComplete="username" value={user} />
          <NewPassword />
          <button className="main">Save and continue</button>
        </form>
      </> : stage === "enrol" ? <>
        <h1>Set up your authenticator app</h1>
        <Say code={say} />
        <form action="/admin/code" method="post">
          <p>In Google Authenticator or Microsoft Authenticator, add an account and scan this code.</p>
          <Qr text={otpauth(APP, user, secret)} />
          <p>If you cannot scan it, enter this key in the app instead, as a time-based account:<code className="key">{secret.match(/.{4}/g)!.join(" ")}</code></p>
          <label>6-digit code shown in the app<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\s*[0-9]{3}\s*[0-9]{3}\s*" maxLength={12} required /></label>
          <button className="main">Finish setup</button>
        </form>
        {renewing ? <form className="aside" action="/admin/authenticator" method="post"><button>Keep the current authenticator</button></form> : null}
      </> : stage === "codes" ? <>
        <h1>Save your recovery codes</h1>
        <form action="/admin/authenticator" method="post">
          <p>If you lose your phone, one of these codes gets you in instead of the app. Each works once. They are not shown again, so print them or keep them in a password manager.</p>
          <ul className="codes">{session.codes?.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
          <button className="main">I have saved them</button>
        </form>
      </> : <>
        <h1>Enter your code</h1>
        <Say code={say} />
        <form action="/admin/code" method="post">
          <label>6-digit code from your authenticator app<input name="code" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={20} autoFocus required /><small>No phone? Enter one of your recovery codes.</small></label>
          <button className="main">Sign in</button>
        </form>
      </>}
      {stage === "codes" ? null : <form className="aside" action="/admin/logout" method="post"><button>Sign out</button></form>}
    </main>
  );
}
