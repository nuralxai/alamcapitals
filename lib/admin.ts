// Sign-in for the admin area. Server only.
// ADMIN_USER starts with a temporary password (ADMIN_PASSWORD_HASH, from npm run password). At the first sign-in it must be replaced, then an
// authenticator app is set up, and from then on every sign-in needs a code as well. What the person sets is kept in DATA_DIR/accounts.json.
// ADMIN_OLD_USER is an earlier login that goes on working, without codes, until ADMIN_USER has finished that setup.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { dataDir, replaceFile } from "./registry.ts";
import { newSecret, stepOf } from "./totp.ts";

const COOKIE = "alam_admin", HOURS = 12, SETUP_HOURS = 0.5, CODES = 8;
/** `temporary`: must be replaced at the next sign-in (deploy/admin-reset.mjs sets it). `used`: the last time step a code was accepted for. */
type Saved = { password?: string; temporary?: boolean; totp?: { secret: string; used: number }; recovery?: string[]; ready?: string };
type Account = { user: string; password: string; old: boolean; saved: Saved };
/** `mark` ties a session to the password and authenticator it was opened with, so changing either ends it. `secret` and `codes` are only held while they are on the screen. */
type Session = { user: string; until: number; mark: string; coded: boolean; secret?: string; codes?: string[] };
export type Stage = "password" | "enrol" | "codes" | "code" | "full";

// Sessions live in memory, on globalThis because each route is its own bundle. A restart signs everyone out.
const store = globalThis as typeof globalThis & { alamSessions?: Map<string, Session>; alamChecks?: number };
const sessions: Map<string, Session> = (store.alamSessions ??= new Map());
const digest = (s: string) => createHash("sha256").update(s).digest();

const derive = (password: string, salt: Buffer) => new Promise<Buffer>((done, fail) =>
  scrypt(password.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, key) => (e ? fail(e) : done(key))));
const hash = async (password: string, salt = randomBytes(16)) => `scrypt:${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
const HASH = /^scrypt:([0-9a-f]{32}):([0-9a-f]{64})$/;
/** The hash of what was typed, made with the salt of `like`. Null while too many checks run: each takes 32 MB for a moment. */
async function attempt(typed: string, like: string) {
  if (typed.length > 200 || (store.alamChecks ?? 0) >= 3) return null;
  store.alamChecks = (store.alamChecks ?? 0) + 1;
  try { return await hash(typed, Buffer.from(HASH.exec(like)![1], "hex")); } finally { store.alamChecks--; }
}
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

function read<T>(name: string): T | undefined {
  try { return JSON.parse(readFileSync(join(dataDir(), name), "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined; throw e; }
}
const savedAll = () => read<Record<string, Saved>>("accounts.json") ?? {};
/** Changes what is saved for a user, in one step with nothing in between. */
function save(user: string, to: (s: Saved) => Saved) {
  const all = savedAll();
  replaceFile(join(dataDir(), "accounts.json"), JSON.stringify({ ...all, [user]: to(all[user] ?? {}) }, null, 1));
}
function accounts(): Account[] {
  const { ADMIN_USER, ADMIN_PASSWORD_HASH, ADMIN_OLD_USER, ADMIN_OLD_PASSWORD_HASH } = process.env, all = savedAll(), list: Account[] = [];
  const add = (name: string | undefined, first: string | undefined, old: boolean) => {
    const user = name?.toLowerCase(), saved = (user && Object.hasOwn(all, user) && all[user]) || {}, password = saved.password ?? first;
    if (user && password && HASH.test(password)) list.push({ user, password, old, saved });
  };
  add(ADMIN_USER, ADMIN_PASSWORD_HASH, false);
  // admin.json is where a changed password was kept while there was one login.
  if (ADMIN_OLD_USER && !list[0]?.saved.ready) add(ADMIN_OLD_USER, read<{ password: string }>("admin.json")?.password ?? ADMIN_OLD_PASSWORD_HASH, true);
  return list;
}
const account = (user: string) => accounts().find((a) => a.user === user);
/** Without a user and password the admin area does not exist. */
export const adminReady = () => accounts().length > 0;

/** The user's name as it is kept when the password is right, otherwise null. */
export async function verify(user: string, password: string) {
  const list = accounts(), a = list.find((x) => same(x.user, user.toLowerCase()));
  if (!list.length) return null;
  const like = (a ?? list[0]).password, typed = await attempt(password, like); // as slow for a wrong user name
  return typed && a && same(typed, like) ? a.user : null;
}

/** Why a new password is not good enough, or null. */
export function weak(password: string): "short" | "simple" | null {
  if (password.length < 12 || password.length > 200) return "short";
  const low = password.toLowerCase(), rest = low.replace(/pass(word)?|qwerty|asdf|letmein|welcome|admin|alam(cap(itals?)?)?|0?123(4(5(6(7(89?0?)?)?)?)?)?|abcd?|20[0-9]{2}/g, "");
  return new Set(low).size < 7 || rest.length < 6 ? "simple" : null;
}
export async function setPassword(user: string, password: string) {
  const made = await hash(password);
  save(user, ({ temporary: _, ...s }) => ({ ...s, password: made }));
}

const cookie = (value: string, age: number) => `${COOKIE}=${value}; Path=/admin; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const markOf = (a: Account) => digest(`${a.password} ${a.saved.totp?.secret ?? ""}`).toString("hex");
/** Opens a session and returns its cookie. Until the code was given (`coded`) it leads only to the remaining sign-in steps, and ends sooner. */
export function signIn(user: string, coded = false, codes?: string[]) {
  const a = account(user);
  if (!a) return cookie("", 0);
  const token = randomBytes(32).toString("base64url"), now = Date.now(), hours = coded || a.old ? HOURS : SETUP_HOURS;
  for (const [k, s] of sessions) if (s.until < now) sessions.delete(k);
  sessions.set(digest(token).toString("hex"), { user, until: now + hours * 3_600_000, mark: markOf(a), coded, codes });
  return cookie(token, hours * 3600);
}
const keyOfSession = async () => { const token = (await cookies()).get(COOKIE)?.value; return token ? digest(token).toString("hex") : ""; };
export async function signOut() {
  sessions.delete(await keyOfSession());
  return cookie("", 0);
}
/** Who is signing in or signed in, and which step comes next. */
export async function visitor() {
  const session = sessions.get(await keyOfSession()), a = session && account(session.user);
  if (!session || !a || session.until < Date.now() || session.mark !== markOf(a)) return null;
  const { saved } = a;
  const stage: Stage = a.old ? "full" : !saved.password || saved.temporary ? "password" : session.codes ? "codes" : !saved.totp || session.secret ? "enrol" : session.coded ? "full" : "code";
  return { user: a.user, stage, session, old: a.old, renewing: Boolean(saved.totp), left: saved.recovery?.length ?? 0 };
}
/** The name of someone who has passed every step. */
export async function admin(): Promise<string | null> {
  const v = await visitor();
  return v?.stage === "full" ? v.user : null;
}

/** The secret being set up in this session. It is saved only once a code from the app has shown that the app has it. */
export const pending = (s: Session) => (s.secret ??= newSecret());
/** Sends someone who is signed in back to the setup. What they have goes on working until the new one is confirmed. */
export const newAuthenticator = (s: Session) => { s.secret = newSecret(); };
/** Finishes the setup and returns new recovery codes, or null when the code is wrong. */
export async function enrol(user: string, s: Session, code: string) {
  const secret = s.secret, used = secret ? stepOf(secret, code) : null;
  if (!secret || used === null) return null;
  const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", salt = randomBytes(16), recovery: string[] = [];
  const codes = Array.from({ length: CODES }, () => Array.from({ length: 10 }, () => letters[randomInt(letters.length)]).join(""));
  for (const c of codes) recovery.push(await hash(c, salt));
  save(user, (now) => ({ ...now, totp: { secret, used }, recovery, ready: now.ready ?? new Date().toISOString() }));
  return codes.map((c) => `${c.slice(0, 5)}-${c.slice(5)}`);
}
/** Checks a code from the app, or a recovery code. Either works once. */
export async function checkCode(user: string, typed: string): Promise<"app" | "recovery" | null> {
  const code = typed.replace(/[\s-]/g, "").toUpperCase(), saved = account(user)?.saved;
  if (!saved?.totp) return null;
  if (/^\d{6}$/.test(code)) {
    const { secret, used } = saved.totp, step = stepOf(secret, code, used);
    if (step === null) return null;
    save(user, (s) => ({ ...s, totp: { secret, used: step } }));
    return "app";
  }
  if (code.length !== 10 || !saved.recovery?.length) return null;
  const made = await attempt(code, saved.recovery[0]);
  if (!made || !account(user)?.saved.recovery?.includes(made)) return null; // read again: it may have been used in the meantime
  save(user, (s) => ({ ...s, recovery: s.recovery?.filter((r) => r !== made) }));
  return "recovery";
}

/** True when the form was sent from this site, not from another one. */
export function sameSite(h: Headers) {
  try { return new URL(h.get("origin") ?? "").host === h.get("host"); } catch { return false; }
}
export const go = (to: string, setCookie?: string) =>
  new Response(null, { status: 303, headers: { Location: to, "Cache-Control": "no-store", ...(setCookie ? { "Set-Cookie": setCookie } : {}) } });

type Field = (name: string) => string;
type Visitor = NonNullable<Awaited<ReturnType<typeof visitor>>>;
/** Runs a form of one of the sign-in steps: it must come from this site and from someone who is at that step. */
export async function stagePost(req: Request, stages: Stage[], run: (v: Visitor, field: Field) => Response | Promise<Response>) {
  if (!sameSite(req.headers)) return new Response("This form was not sent from the admin area.", { status: 403 });
  const v = await visitor();
  if (!v || !stages.includes(v.stage)) return go("/admin");
  const form = await req.formData().catch(() => null);
  return run(v, (name) => { const x = form?.get(name); return typeof x === "string" ? x : ""; });
}
/** Runs an admin form for someone fully signed in. */
export const adminPost = (req: Request, run: (user: string, field: Field) => Response | Promise<Response>) => stagePost(req, ["full"], (v, field) => run(v.user, field));
