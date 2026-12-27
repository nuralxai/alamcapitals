import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AdminBar, { Say } from "@/components/AdminBar";
import { admin } from "@/lib/admin";
import { allocation, offer, percent, usd } from "@/lib/content";
import { applicants, STATUSES, type Status } from "@/lib/registry";
import { myt } from "@/lib/time";

const HINT: Record<Status, string> = { applied: "Not looked at yet", review: "Checks or offer documents in progress", allocated: "Accepted, with the amount below", declined: "Not taken further" };

export default async function Applicant({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ say?: string | string[] }> }) {
  if (!(await admin())) redirect("/admin");
  const { id } = await params, { say } = await searchParams, all = applicants(), a = all.find((x) => x.id === id);
  if (!a) notFound();
  const others = all.filter((x) => x.id !== id && x.email.toLowerCase() === a.email.toLowerCase());
  const left = offer.raise - all.reduce((sum, x) => sum + (x.id === id ? 0 : x.allocated), 0);
  return (
    <>
      <AdminBar />
      <main id="main" className="one">
        <p><Link href="/admin">All registrations</Link></p>
        <h1>{a.name} <span className={`tag ${a.status}`}>{STATUSES[a.status]}</span></h1>
        <Say code={typeof say === "string" ? say : undefined} />
        <div className="cols">
          <section>
            <dl className="facts">
              <div><dt>Reference</dt><dd>{a.id}</dd></div>
              <div><dt>Registered</dt><dd>{myt(a.at)}</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${a.email}`}>{a.email}</a></dd></div>
              <div><dt>Phone / WhatsApp</dt><dd>{a.phone.startsWith("+") ? <a href={`https://wa.me/${a.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{a.phone}</a> : a.phone}</dd></div>
              <div><dt>Country</dt><dd>{a.country}</dd></div>
              <div><dt>Amount</dt><dd>{usd(a.amount)}</dd></div>
              <div><dt>Proposed allocation</dt><dd>{percent(a.percent)}</dd></div>
              {a.allocated ? <div><dt>Allocated</dt><dd>{usd(a.allocated)}, {percent(allocation(a.allocated))}</dd></div> : null}
              <div><dt>Consent to keep details</dt><dd>Given {myt(a.at)}</dd></div>
              {others.length ? <div><dt>Same email</dt><dd>{others.map((x) => <Link key={x.id} href={`/admin/${x.id}`}>{x.id} </Link>)}</dd></div> : null}
            </dl>
            <h2>History</h2>
            <ol className="history">
              {[...a.history].reverse().map((h, i) => <li key={i}><small>{myt(h.at)}, {h.by}</small>{h.status ? <strong>{STATUSES[h.status]}{h.allocated ? `: ${usd(h.allocated)}, ${percent(allocation(h.allocated))}` : ""}</strong> : null}{h.note ? <p>{h.note}</p> : null}</li>)}
              <li><small>{myt(a.at)}</small><strong>Registered on the website</strong></li>
            </ol>
          </section>
          <section>
            <form className="decide" action="/admin/update" method="post">
              <h2>Decision</h2>
              <input type="hidden" name="id" value={a.id} />
              <fieldset key={a.status}><legend>Status</legend>{(Object.keys(STATUSES) as Status[]).map((s) => <label key={s}><input type="radio" name="status" value={s} defaultChecked={s === a.status} /><span>{STATUSES[s]}<small>{HINT[s]}</small></span></label>)}</fieldset>
              <label>Allocated amount in USD<input key={a.allocated} name="allocated" type="number" min={offer.step} step={offer.step} max={left} defaultValue={Math.min(a.allocated || a.amount, left) || undefined} /><small>Used only for Allocated. {usd(left)} ({percent(allocation(left))}) is available.</small></label>
              <label>Note, seen only here<textarea key={a.updated} name="note" rows={4} maxLength={2000} /></label>
              <button className="main">Save</button>
              <p>The applicant is not told automatically. Use their WhatsApp or email link to let them know.</p>
            </form>
            <details className="erase"><summary>Delete this registration</summary>
              <form action="/admin/remove" method="post">
                <input type="hidden" name="id" value={a.id} />
                <p>This deletes the details, notes and history for good. Use it when someone asks for their data to be deleted.</p>
                <label><input type="checkbox" name="sure" value="yes" required /><span>Yes, delete it for good</span></label>
                <button>Delete</button>
              </form>
            </details>
          </section>
        </div>
      </main>
    </>
  );
}
