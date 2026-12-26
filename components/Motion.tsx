"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Engine } from "@/lib/motion/engine";

/** The shared light-field canvas. It stays mounted between pages, so it morphs from one page's form to the next. */
export default function Motion() {
  const path = usePathname();
  const engine = useRef<Engine | null>(null);
  useEffect(() => {
    let gone = false;
    import("@/lib/motion/engine").then(({ start }) => { if (!gone) engine.current = start(); }).catch(() => { /* the site reads fully without it */ });
    return () => { gone = true; engine.current?.destroy(); engine.current = null; };
  }, []);
  useEffect(() => { // animated tab icon: a ribbon draws the lotus
    let stop = () => {}, gone = false;
    import("@/lib/motion/favicon").then(({ startFavicon }) => { if (!gone) stop = startFavicon(); }).catch(() => { /* the static icon stays */ });
    return () => { gone = true; stop(); };
  }, []);
  useEffect(() => { // light behind the logo pointer
    let stop = () => {}, gone = false;
    import("@/lib/motion/cursor").then(({ startCursor }) => { if (!gone) stop = startCursor(); }).catch(() => { /* the logo pointer works without it */ });
    return () => { gone = true; stop(); };
  }, []);
  useEffect(() => { const t = requestAnimationFrame(() => engine.current?.refresh()); return () => cancelAnimationFrame(t); }, [path]);
  return <canvas data-field aria-hidden="true" />;
}
