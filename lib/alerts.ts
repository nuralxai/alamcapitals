// Emails ALERT_TO when someone registers as an angel investor. Server only.
// The registration is saved first and never waits for this. Its reference stays in DATA_DIR/alerts.json until the email
// is accepted, so a mail problem, a restart or missing settings only delay the alert.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createTransport } from "nodemailer";
import { allocation, percent, site, usd } from "./content.ts";
import { applicant, dataDir, replaceFile, type Applicant } from "./registry.ts";
import { myt } from "./time.ts";

const MINUTE = 60_000, LISTED = 50;
// On globalThis because each route is its own bundle.
const store = globalThis as typeof globalThis & { alamAlerts?: { busy: boolean; fails: number; sent: number; timer?: NodeJS.Timeout } };
const state = (store.alamAlerts ??= { busy: false, fails: 0, sent: 0 });

function settings() {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass, MAIL_FROM: from, ALERT_TO: to } = process.env, port = Number(SMTP_PORT || 587);
  return host && from && to && (!user || pass) ? { host, port, from, to, auth: user ? { user, pass } : undefined } : null;
}

const file = () => join(dataDir(), "alerts.json");
function waiting(): string[] {
  try { return JSON.parse(readFileSync(file(), "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") console.error("alerts.json is unreadable:", (e as Error).message); return []; }
}

/** The contact details stay in the admin area, behind its sign-in, so that deleting a registration there leaves no copy of them in a mailbox. */
function message(people: Applicant[]) {
  const one = people.length === 1, [a] = people;
  return {
    subject: one ? `New angel investor registration: ${usd(a.amount)}, ${a.country}` : `${people.length} new angel investor registrations`,
    text: [
      one ? "Someone has registered on the angel investor page." : `${people.length} people have registered on the angel investor page.`, "",
      ...people.slice(0, LISTED).flatMap((p) => [
        `Name: ${p.name}`, `Country: ${p.country}`, `Investment: ${usd(p.amount)}`, `Proposed allocation: ${percent(p.percent ?? allocation(p.amount))}`,
        `Registered: ${myt(p.at)} (Malaysia time)`, `Reference: ${p.id}`, `Phone and email: ${site.origin}/admin/${p.id}`, "",
      ]),
      ...(people.length > LISTED ? [`The other ${people.length - LISTED} are in the admin area: ${site.origin}/admin`, ""] : []),
      "Sent automatically by the ALAM website.",
    ].join("\n"),
  };
}

function later(ms: number) { clearTimeout(state.timer); state.timer = setTimeout(send, ms); }

/** Sends one email about everyone waiting. At most one a minute, and after a failure again in 2, 4, 8 and so on up to 60 minutes. */
async function send() {
  const s = settings();
  if (!s || state.busy) return;
  const wait = state.sent + MINUTE - Date.now();
  if (wait > 0) return later(wait);
  const ids = waiting();
  if (!ids.length) return;
  state.busy = true;
  try {
    const people = ids.map(applicant).filter((a) => !!a);
    if (people.length) {
      const { host, port, auth, from, to } = s, secure = port === 465 || port === 2465;
      const mail = createTransport({ host, port, secure, requireTLS: !secure, auth, connectionTimeout: 20_000, greetingTimeout: 20_000, socketTimeout: 30_000 });
      await mail.sendMail({ from, to, ...message(people) });
      state.sent = Date.now();
    }
    replaceFile(file(), JSON.stringify(waiting().filter((id) => !ids.includes(id))));
    state.fails = 0;
    if (waiting().length) later(MINUTE);
  } catch (e) {
    // Only the kind of failure: a mail server's answer can repeat addresses.
    const { code, responseCode } = e as { code?: string; responseCode?: number };
    console.error("alert email not sent, trying again later:", code ?? (e as Error).name, responseCode ?? "");
    later(Math.min(60, 2 ** ++state.fails) * MINUTE);
  } finally { state.busy = false; }
}

/** Puts a new registration in line for an email, without waiting for it. */
export function alertAbout(id: string) {
  replaceFile(file(), JSON.stringify([...waiting(), id]));
  void send();
}
/** Picks up what was still waiting when the site last stopped. */
export const resumeAlerts = () => void send();

/** For the admin area: null while all is well. */
export const alertProblem = () => (!settings() ? "off" : state.fails ? "failing" : null);
