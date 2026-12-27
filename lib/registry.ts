// Keeps the angel investor registrations in one file on the server, DATA_DIR/registrations.jsonl. Server only.
// Each line is one event (a registration or a change to it), so the file is also the history. The site runs as a
// single process and every step here is synchronous, so no two changes can overlap.
import { randomInt } from "node:crypto";
import { chmodSync, closeSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeSync } from "node:fs";
import { join } from "node:path";
import { allocation, offer } from "./content.ts";
import type { Registration } from "./registration.ts";

export const STATUSES = { applied: "Applied", review: "Under review", allocated: "Allocated", declined: "Declined" } as const;
export type Status = keyof typeof STATUSES;
export const isStatus = (s: string): s is Status => Object.hasOwn(STATUSES, s);

type Applied = Registration & { t: "applied"; id: string; at: string; percent: number; raise: number; dilution: number; consent: string };
type Change = { t: "change"; id: string; at: string; by: string; status?: Status; allocated?: number; note?: string };
export type Applicant = Omit<Applied, "t"> & { status: Status; allocated: number; updated: string; history: Omit<Change, "t" | "id">[] };

/** Names the wording of the personal-data notice that was agreed to. Change it when the notice in ShareForm changes. */
const CONSENT = "2026-12-27";
const MOST = 5000; // keeps a flood of made-up registrations from filling the shared server's disk
const DAY = 86_400_000;

export const dataDir = () => {
  const dir = process.env.DATA_DIR || join(/* turbopackIgnore: true */ process.cwd(), "data");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
};
const file = () => join(dataDir(), "registrations.jsonl");

/** Replaces a private file in one step, so that a crash leaves either the old or the new one. */
export function replaceFile(path: string, text: string) {
  const fd = openSync(`${path}.new`, "w", 0o600);
  try { writeSync(fd, text); fsyncSync(fd); } finally { closeSync(fd); }
  renameSync(`${path}.new`, path);
}
function append(event: Applied | Change) {
  const path = file(), fd = openSync(path, "a", 0o600);
  // The leading line break keeps this event whole if a crash cut the one before it short.
  try { writeSync(fd, `\n${JSON.stringify(event)}\n`); fsyncSync(fd); } finally { closeSync(fd); }
  chmodSync(path, 0o600);
}
function lines() {
  try { return readFileSync(file(), "utf8").split("\n").filter(Boolean); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; throw e; }
}

/** Everyone who registered, newest first. */
export function applicants(): Applicant[] {
  const all = new Map<string, Applicant>();
  let broken = 0;
  for (const line of lines()) {
    let e: Applied | Change;
    try { e = JSON.parse(line); } catch { broken++; continue; }
    if (e.t === "applied") { const { t: _, ...r } = e; all.set(e.id, { ...r, status: "applied", allocated: 0, updated: e.at, history: [] }); continue; }
    const a = all.get(e.id);
    if (!a) continue;
    const { t: _, id: __, ...change } = e;
    a.history.push(change); a.updated = e.at;
    if (e.status) { a.status = e.status; a.allocated = e.status === "allocated" ? e.allocated ?? a.amount : 0; }
  }
  if (broken) console.error(`registrations: ${broken} unreadable line(s) skipped`);
  return [...all.values()].reverse();
}
export const applicant = (id: string) => applicants().find((a) => a.id === id);

/** Saves a registration and returns its reference. Pressing the button again within a day gives the same one, which is then not `fresh`. */
export function register(r: Registration): { id: string; fresh: boolean } {
  const all = applicants(), digits = (s: string) => s.replace(/\D/g, "");
  const again = all.find((a) => a.status === "applied" && a.amount === r.amount && a.name === r.name && a.country === r.country
    && a.email.toLowerCase() === r.email.toLowerCase() && digits(a.phone) === digits(r.phone) && Date.now() - Date.parse(a.at) < DAY);
  if (again) return { id: again.id, fresh: false };
  if (all.length >= MOST) throw new Error("the registration file is full");
  const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  let id: string;
  do id = `AC-${Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("")}`; while (all.some((a) => a.id === id));
  append({ t: "applied", id, at: new Date().toISOString(), ...r, percent: allocation(r.amount), raise: offer.raise, dilution: offer.dilution, consent: CONSENT });
  return { id, fresh: true };
}

export type Refusal = "missing" | "amount" | "full" | "nothing";
/** Moves an applicant to a status and/or adds a note. Allocations together can never pass the amount being raised. */
export function change(id: string, by: string, to: { status: Status; allocated: number; note: string }): Refusal | null {
  const all = applicants(), a = all.find((x) => x.id === id);
  if (!a) return "missing";
  const giving = to.status === "allocated", moved = to.status !== a.status || (giving && to.allocated !== a.allocated);
  if (!moved && !to.note) return "nothing";
  if (giving && moved) {
    if (!Number.isInteger(to.allocated) || to.allocated < offer.step || to.allocated % offer.step) return "amount";
    if (all.reduce((sum, x) => sum + (x.id === id ? 0 : x.allocated), to.allocated) > offer.raise) return "full";
  }
  append({ t: "change", id, at: new Date().toISOString(), by, ...(moved ? { status: to.status, ...(giving ? { allocated: to.allocated } : {}) } : {}), ...(to.note ? { note: to.note } : {}) });
  return null;
}

/** Deletes a person's details and history for good, for example when they ask for it. */
export function remove(id: string) {
  const keep = lines().filter((l) => { try { return JSON.parse(l).id !== id; } catch { return true; } });
  replaceFile(file(), keep.map((l) => `${l}\n`).join(""));
}
