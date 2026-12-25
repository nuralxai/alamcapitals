"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Lotus from "@/components/Lotus";
import { site } from "@/lib/content";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  useEffect(() => {
    // On route change: close menu and move focus to the new main heading.
    setOpen(false);
    if (first.current) { first.current = false; return; }
    if (!window.location.hash) document.querySelector<HTMLElement>("main h1")?.focus();
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btn.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="ALAM CAPITALS LIMITED, home">
          <Lotus id="head" className="logo-mark" stem="currentColor" />
          <span>{site.name}</span>
        </Link>
        <button ref={btn} className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={`nav${open ? " open" : ""}`} aria-label="Main">
          <ul>
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={n.href === "/contact-us" ? "btn" : undefined} aria-current={path === n.href ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <span className="read-bar" aria-hidden="true" />
    </header>
  );
}
