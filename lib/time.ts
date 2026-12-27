/** 2026-12-27 18:05, in Malaysia time. */
export const myt = (iso: string) => new Date(iso).toLocaleString("sv-SE", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "short", timeStyle: "short" });
