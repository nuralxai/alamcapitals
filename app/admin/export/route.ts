import { admin, go } from "@/lib/admin";
import { allocation } from "@/lib/content";
import { myt } from "@/lib/time";
import { applicants, STATUSES } from "@/lib/registry";

/** A cell that a spreadsheet shows as text. A leading = + - or @ would otherwise run as a formula. */
const cell = (v: string | number) => { const s = String(v); return `"${(typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`; };
/** Phone numbers hold only digits, spaces, + - ( ), so this keeps the + and the leading zero in Excel. */
const phone = (s: string) => `"=""${s}"""`;

/** All registrations as a CSV file that opens in Excel. */
export async function GET() {
  if (!(await admin())) return go("/admin");
  const head = ["Reference", "Registered (Malaysia time)", "Name", "Email", "Phone / WhatsApp", "Country", "Amount (USD)", "Allocation (%)", "Status", "Allocated (USD)", "Allocated (%)", "Last change (Malaysia time)", "Notes"];
  const rows = applicants().map((a) => [
    cell(a.id), cell(myt(a.at)), cell(a.name), cell(a.email), phone(a.phone), cell(a.country), cell(a.amount), cell(a.percent), cell(STATUSES[a.status]),
    cell(a.allocated || ""), cell(a.allocated ? allocation(a.allocated) : ""), cell(myt(a.updated)), cell(a.history.filter((h) => h.note).map((h) => `${myt(h.at)}: ${h.note}`).join("\n")),
  ].join(","));
  return new Response(`\ufeff${[head.map(cell).join(","), ...rows].join("\r\n")}\r\n`, { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store",
    "Content-Disposition": `attachment; filename="alam-angel-investors-${myt(new Date().toISOString()).slice(0, 10)}.csv"`,
  } });
}
