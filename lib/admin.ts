// Sign-in for the admin area. Server only.
// The first password comes from ADMIN_PASSWORD_HASH (npm run password). One set in the admin area is kept as a hash in DATA_DIR/admin.json and wins.
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { dataDir, replaceFile } from "./registry.ts";

const COOKIE = "alam_admin", HOURS = 12;
// Sessions live in memory, on globalThis because each route is its own bundle. A restart signs everyone out.
const store = globalThis as typeof globalThis & { alamSessions?: Map<string, { user: string; until: number }>; alamChecks?: number };
const sessions = (store.alamSessions ??= new Map());
const digest = (s: string) => createHash("sha256").update(s).digest();

const derive = (password: string, salt: Buffer) => new Promise<Buffer>((done, fail) =>
  scrypt(password.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, key) => (e ? fail(e) : done(key))));
const hash = async (password: string) => { const salt = randomBytes(16); return `scrypt:${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`; };

function account() {
  const user = process.env.ADMIN_USER;
  let stored = process.env.ADMIN_PASSWORD_HASH;
  try { stored = JSON.parse(readFileSync(join(dataDir(), "admin.json"), "utf8")).password; }
  catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
  const m = /^scrypt:([0-9a-f]{32}):([0-9a-f]{64})$/.exec(stored ?? "");
  return user && m ? { user, salt: Buffer.from(m[1], "hex"), key: Buffer.from(m[2], "hex") } : null;
}
/** Without a user and password the admin area does not exist. */
export const adminReady = () => account() !== null;

export async function verify(user: string, password: string) {
  const a = account();
  if (!a || password.length > 200 || (store.alamChecks ?? 0) >= 3) return false; // each check takes 32 MB for a moment
  store.alamChecks = (store.alamChecks ?? 0) + 1;
  try {
    const right = timingSafeEqual(await derive(password, a.salt), a.key);
    return timingSafeEqual(digest(user), digest(a.user)) && right;
  } finally { store.alamChecks--; }
}
export async function setPassword(password: string) {
  replaceFile(join(dataDir(), "admin.json"), JSON.stringify({ password: await hash(password) }));
  sessions.clear();
}

const cookie = (value: string, age: number) => `${COOKIE}=${value}; Path=/admin; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
export function signIn(user: string) {
  const token = randomBytes(32).toString("base64url"), now = Date.now();
  for (const [k, s] of sessions) if (s.until < now) sessions.delete(k);
  sessions.set(digest(token).toString("hex"), { user, until: now + HOURS * 3_600_000 });
  return cookie(token, HOURS * 3600);
}
export async function signOut() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) sessions.delete(digest(token).toString("hex"));
  return cookie("", 0);
}
export async function admin(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value, s = token ? sessions.get(digest(token).toString("hex")) : undefined;
  return s && s.until > Date.now() ? s.user : null;
}

/** True when the form was sent from this site, not from another one. */
export function sameSite(h: Headers) {
  try { return new URL(h.get("origin") ?? "").host === h.get("host"); } catch { return false; }
}
export const go = (to: string, setCookie?: string) =>
  new Response(null, { status: 303, headers: { Location: to, "Cache-Control": "no-store", ...(setCookie ? { "Set-Cookie": setCookie } : {}) } });

/** Runs an admin form: it must come from this site and from someone signed in. */
export async function adminPost(req: Request, run: (user: string, field: (name: string) => string) => Response | Promise<Response>) {
  if (!sameSite(req.headers)) return new Response("This form was not sent from the admin area.", { status: 403 });
  const user = await admin();
  if (!user) return go("/admin");
  const form = await req.formData().catch(() => null);
  return run(user, (name) => { const v = form?.get(name); return typeof v === "string" ? v : ""; });
}
