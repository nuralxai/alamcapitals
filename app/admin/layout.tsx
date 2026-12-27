import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminReady } from "@/lib/admin";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "ALAM admin" }, description: "Staff only.", robots: { index: false, follow: false, noarchive: true }, openGraph: null, twitter: null };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminReady()) notFound();
  return <div className="desk">{children}</div>;
}
