import Link from "next/link";
import AdminBar, { Say } from "@/components/AdminBar";
import AdminSteps from "@/components/AdminSteps";
import { visitor } from "@/lib/admin";
import { alertProblem } from "@/lib/alerts";
import { allocation, offer, percent, usd } from "@/lib/content";
import { applicants, isStatus, STATUSES, type Status } from "@/lib/registry";
import { myt } from "@/lib/time";

const SHOWN = 300;
type Query = Promise<Record<string, string | string[] | undefined>>;

export default async function Admin({ searchParams }: { searchParams: Query }) {
  const query = await searchParams, get = (k: string) => { const v = query[k]; return typeof v === "string" ? v : ""; };
  const at = await visitor();
  if (at && at.stage !== "full") return <AdminSteps at={at} say={get("say")} />;
  if (!at) return (
    <main id="main" className="login">
      <h1>ALAM admin</h1>
      <Say code={get("say")} />
      <form action="/admin/login" method="post">
        <label>User name<input name="user" autoComplete="username" autoCapitalize="none" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="main">Sign in</button>
      </form>
    </main>
  );

  const alerts = alertProblem();
  const all = applicants(), status = get("status"), q = get("q").trim(), low = q.toLowerCase();
  const list = all.filter((a) => (!isStatus(status) || a.status === status) && (!low || [a.id, a.name, a.email, a.phone, a.country].some((v) => v.toLowerCase().includes(low))));
  const given = all.reduce((sum, a) => sum + a.allocated, 0), open = all.filter((a) => a.status === "applied" || a.status === "review");
  const tab = (s: Status | "", label: string, n: number) => <Link key={s} href={`/admin?${new URLSearchParams({ ...(s && { status: s }), ...(q && { q }) })}`} aria-current={(isStatus(status) ? status : "") === s ? "page" : undefined}>{label} <b>{n}</b></Link>;
  return (
    <>
      <AdminBar />
      <main id="main">
        <h1>Registrations</h1>
        <Say code={get("say")} />
        {alerts ? <p className="say" role="status">{alerts === "off"
          ? "Email alerts are not set up yet. New registrations are saved here, and the first alert will include those still waiting."
          : "The last email alert could not be sent. Registrations are saved here, and the site keeps trying to send it."}</p> : null}
        <dl className="sums">
          <div><dt>Registered</dt><dd>{all.length}</dd></div>
          <div><dt>Waiting for a decision</dt><dd>{open.length}<small>{usd(open.reduce((sum, a) => sum + a.amount, 0))} requested</small></dd></div>
          <div><dt>Allocated</dt><dd>{percent(allocation(given))}<small>{usd(given)}</small></dd></div>
          <div><dt>Still available</dt><dd>{percent(allocation(offer.raise - given))}<small>{usd(offer.raise - given)} of {usd(offer.raise)}</small></dd></div>
        </dl>
        <div className="tools">
          <nav className="tabs" aria-label="Status">{tab("", "All", all.length)}{(Object.keys(STATUSES) as Status[]).map((s) => tab(s, STATUSES[s], all.filter((a) => a.status === s).length))}</nav>
          <form className="find" role="search">{isStatus(status) ? <input type="hidden" name="status" value={status} /> : null}<input type="search" name="q" defaultValue={q} aria-label="Search name, email, phone or reference" placeholder="Name, email, phone…" /><button>Search</button></form>
        </div>
        {list.length ? (
          <table>
            <thead><tr><th>Name</th><th>Contact</th><th>Country</th><th className="n">Amount</th><th className="n">Allocation</th><th>Status</th><th>Registered</th></tr></thead>
            <tbody>{list.slice(0, SHOWN).map((a) => (
              <tr key={a.id}>
                <td data-l="Name"><Link href={`/admin/${a.id}`}>{a.name}</Link><small>{a.id}</small></td>
                <td data-l="Contact">{a.email}<small>{a.phone}</small></td>
                <td data-l="Country">{a.country}</td>
                <td data-l="Amount" className="n">{usd(a.amount)}</td>
                <td data-l="Allocation" className="n">{percent(a.percent)}{a.allocated && a.allocated !== a.amount ? <small>given {percent(allocation(a.allocated))}</small> : null}</td>
                <td data-l="Status"><span className={`tag ${a.status}`}>{STATUSES[a.status]}</span></td>
                <td data-l="Registered">{myt(a.at)}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <p className="none">{all.length ? "No registration matches." : "Nobody has registered yet. New registrations appear here as soon as someone sends the form."}</p>}
        {list.length > SHOWN ? <p className="none">Showing the newest {SHOWN} of {list.length}. Search to find an older one, or export them all.</p> : null}
        <p className="foot">Times are in Malaysia time. Allocations are proposed until confirmed in the offer documents.</p>
      </main>
    </>
  );
}
