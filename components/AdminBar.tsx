import Link from "next/link";

const SAY: Record<string, string> = {
  wrong: "The user name or password is not right.", wait: "Too many tries. Wait 15 minutes, then try again.",
  saved: "Saved.", nothing: "Nothing was changed.", amount: "Enter the allocated amount in multiples of USD 1,000.",
  full: "That is more than the amount still available for allocation.", missing: "That registration no longer exists.",
  removed: "The registration was deleted.", sure: "Tick the box first to confirm that you want to delete it.",
  short: "Use at least 12 characters.", differ: "The two new passwords are not the same.", changed: "Password changed. Sign in with the new one.",
};
const GOOD = ["saved", "removed", "changed"];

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
        <Link href="/admin/password">Change password</Link>
        <form action="/admin/logout" method="post"><button>Sign out</button></form>
      </nav>
    </header>
  );
}
