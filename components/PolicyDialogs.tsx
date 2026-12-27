"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { offerOpen, site } from "@/lib/content";

// Draft policy text, pending business-owner approval (PRD: owner supplies privacy and terms copy).
const POLICIES = {
  privacy: {
    title: "Privacy Policy",
    body: (
      <>
        <p>{site.name} respects your privacy and handles personal data in line with the Personal Data Protection Act 2010 (Malaysia).</p>
        <p><strong>What we collect.</strong> {offerOpen ? "The angel investor form asks for your name, email address, phone number, country and investment amount, and we keep them with the date and the status of your registration. The form also puts them into a WhatsApp message for you to send." : "This website has no enquiry form and does not ask for your personal details."} If you contact us on WhatsApp, we receive your WhatsApp number, your profile name and whatever you choose to send.</p>
        <p><strong>Why.</strong> We use this information only to respond to you and to discuss the services, products{offerOpen ? ", collaboration or investor registration" : " or collaboration"} you asked about. We do not sell your data.</p>
        <p><strong>Sharing.</strong> Your message may be shared with our group companies and service providers who help us respond, under appropriate confidentiality obligations. WhatsApp handles messages under its own privacy policy.</p>
        <p><strong>Retention.</strong> We keep conversations{offerOpen ? " and registrations" : ""} only as long as needed to handle your request, or as the law requires, and then delete them.</p>
        <p><strong>Your rights.</strong> You may ask to access, correct or delete your personal data by messaging us on <a href="/whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>.</p>
        <p><strong>Cookies.</strong> This website sets no cookies for visitors and uses no analytics or advertising trackers. If you pause the animations, your browser remembers that choice on your device only.</p>
        <p>Please do not send patient records or other sensitive personal information.</p>
        <p>Last updated: 27 December 2026</p>
      </>
    ),
  },
  terms: {
    title: "Terms of Use",
    body: (
      <>
        <p>This website is provided by {site.name} for general information about our company, services and products.</p>
        <p>Content is provided in good faith but may change without notice and does not form an offer or contract. Product capabilities described as proposed or in development are subject to validation and may change.</p>
        <p>All trademarks, names and content on this site belong to {site.name} or their respective owners and may not be reused without permission.</p>
        <p>Links to external websites are provided for convenience; we are not responsible for their content.</p>
        <p>Questions about these terms can be sent to us on <a href="/whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>.</p>
        <p>Last updated: 25 December 2026</p>
      </>
    ),
  },
} as const;

type Key = keyof typeof POLICIES;

export default function PolicyDialogs() {
  const path = usePathname();
  const refs = { privacy: useRef<HTMLDialogElement>(null), terms: useRef<HTMLDialogElement>(null) };
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1) as Key;
      if (h in POLICIES) {
        const d = refs[h].current;
        if (d && !d.open) { opener.current = document.activeElement; d.showModal(); }
      }
    };
    sync();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href$='#privacy'],a[href$='#terms']") as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      const key = a.hash.slice(1) as Key;
      opener.current = a;
      refs[key].current?.showModal();
    };
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    return () => { window.removeEventListener("hashchange", sync); document.removeEventListener("click", onClick); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const onClose = () => {
    if (/^#(privacy|terms)$/.test(window.location.hash)) history.replaceState(null, "", window.location.pathname + window.location.search);
    const t = opener.current as HTMLElement | null;
    if (t && document.contains(t) && t !== document.body) t.focus();
    else document.querySelector<HTMLElement>("main h1")?.focus();
  };

  return (
    <>
      {(Object.keys(POLICIES) as Key[]).map((k) => (
        <dialog key={k} ref={refs[k]} aria-labelledby={`${k}-title`} onClose={onClose}>
          <h2 id={`${k}-title`} style={{ fontSize: 28, lineHeight: "36px" }}>{POLICIES[k].title}</h2>
          {POLICIES[k].body}
          <form method="dialog"><button className="btn">Close</button></form>
        </dialog>
      ))}
    </>
  );
}
