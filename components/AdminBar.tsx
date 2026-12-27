import Link from "next/link";
import "@/app/admin/steps.css";

const SAY: Record<string, string> = {
  wrong: "The user name or password is not right.", wait: "Too many tries. Wait 15 minutes, then try again.",
  saved: "Saved.", nothing: "Nothing was changed.", amount: "Enter the allocated amount in multiples of USD 1,000.",
  full: "That is more than the amount still available for allocation.", missing: "That registration no longer exists.",
  removed: "The registration was deleted.", sure: "Tick the box first to confirm that you want to delete it.",
  short: "Use at least 12 characters.", simple: "That password is too easy to guess. Avoid common words, years and repeated characters.", same: "Choose a password that is different from the current one.",
  current: "The current password is not right.", code: "That code is not right, or it was used already. Wait for the next one. If it keeps failing, set your phone's time to automatic.",
  ready: "You are all set. From now on, sign in with your password and a code from the app.", recovery: "You signed in with a recovery code, which cannot be used again. If your phone is lost, set up the authenticator again below.", differ: "The two new passwords are not the same.", changed: "Password changed. Sign in with the new one.",
};
const GOOD = ["saved", "removed", "changed", "ready", "recovery"];

/** The result of the last action, from ?say= in the address. */
export function Say({ code }: { code?: string }) {
  return code && Object.hasOwn(SAY, code) ? <p className={`say${GOOD.includes(code) ? " good" : ""}`} role="status">{SAY[code]}</p> : null;
}

export default function AdminBar() {
  return (
    <header className="bar">
      <Link className="brand" href="/admin">ALAM <span>Angel investors</span></Link>
      <nav aria-label="Admin">
        <a href="/admin/export" download>Export CSV</a>
        <Link href="/admin/password">Password and authenticator</Link>
        <form action="/admin/logout" method="post"><button>Sign out</button></form>
      </nav>
    </header>
  );
}
