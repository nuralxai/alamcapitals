import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import { adminReady } from "@/lib/admin";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "ALAM admin" }, description: "Staff only.", robots: { index: false, follow: false, noarchive: true }, openGraph: null, twitter: null };

/** The admin area in the public site's look. admin.css shows the header and the lotus of light on the sign-in screens only (`main.login`). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminReady()) notFound();
  return (
    <div className="desk">
      <Motion />
      <Header />
      <div className="light" data-scene="lotus" aria-hidden="true" />
      {children}
      <button className="linkbtn calm" data-motion-toggle hidden>Pause animation</button>
    </div>
  );
}
