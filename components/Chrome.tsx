"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Puts the public site's header, footer and light field around a page. The admin area goes without them. */
export default function Chrome({ before, after, children }: { before: ReactNode; after: ReactNode; children: ReactNode }) {
  return /^\/admin(\/|$)/.test(usePathname()) ? children : <>{before}<main id="main">{children}</main>{after}</>;
}
