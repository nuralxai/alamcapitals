// Counts attempts per visitor address in memory. Server only.
const store = globalThis as typeof globalThis & { alamLimits?: Map<string, { n: number; until: number }> };
const counts = (store.alamLimits ??= new Map());

/** nginx sets X-Real-IP itself, so a visitor cannot choose it. */
export const addressOf = (h: Headers) => h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";

/** Counts one attempt. False once there were more than `most` within `minutes`. */
export function allow(key: string, most: number, minutes: number) {
  const now = Date.now();
  if (counts.size > 10_000) for (const [k, v] of counts) if (v.until < now) counts.delete(k);
  let c = counts.get(key);
  if (!c || c.until < now) counts.set(key, (c = { n: 0, until: now + minutes * 60_000 }));
  return ++c.n <= most;
}
export const forget = (key: string) => counts.delete(key);
