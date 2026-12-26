import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Hero from "@/components/Hero";
import Lotus from "@/components/Lotus";
import { WhatsAppCta } from "@/components/WhatsApp";
import JsonLd from "@/components/JsonLd";
import { pageGraphs } from "@/lib/seo";
import Words from "@/components/Words";
import { about } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "About ALAM CAPITALS: Vision, Group Companies, Global Presence" },
  description: "ALAM CAPITALS LIMITED is a technology and strategic investment company in Kuala Lumpur, with group companies and delivery in the UK and India.",
  alternates: { canonical: "/about-us" },
};

const css = (v: Record<string, string | number>) => v as CSSProperties;
const count = (s: string) => s.split(" ").length;

/** A full-height section over its own form of light. */
function Act({ scene, colour, flip, label, children }: { scene: string; colour: string; flip?: boolean; label?: string; children: ReactNode }) {
  return (
    <section className={`scene act${flip ? " flip" : ""}`} data-scene={scene} aria-labelledby={label} style={css({ "--c": colour })}>
      <div className="container"><Lotus id={`still-${scene}`} className="glyph" stem="#7bc46a" /><div className="act-copy">{children}</div></div>
    </section>
  );
}
/** A statement whose words light up as it is scrolled through. */
function Creed({ scene, colour, flip, id, title, text }: { scene: string; colour: string; flip?: boolean; id: string; title: string; text: string }) {
  return (
    <section className={`scene act creed${flip ? " flip" : ""}`} data-scene={scene} data-progress aria-labelledby={id} style={css({ "--c": colour, "--n": count(text), "--from": 0 })}>
      <div className="container pin"><Lotus id={`still-${scene}`} className="glyph" stem="#7bc46a" /><div className="act-copy"><h2 id={id}>{title}</h2><p className="say"><Words text={text} /></p></div></div>
    </section>
  );
}

export default function About() {
  const [, lead, ...rest] = about.intro;
  return (
    <div data-mark>
      <JsonLd data={pageGraphs.about} />
      <Hero scene="globe" title={about.h1}><p>{about.intro[0]}</p></Hero>
      <Act scene="skyline" colour="#feed2b">
        <p className="opening"><Words text={lead} /></p>
        {rest.map((p) => <p key={p} className="lead">{p}</p>)}
      </Act>
      <Creed scene="eye" colour="#feed2b" flip id="vision" title="Our Vision" text={about.vision} />
      <Creed scene="summit" colour="#6fdc55" id="mission" title="Our Mission" text={about.mission} />
      <Act scene="group" colour="#6fb0ff" flip label="eco">
        <h2 id="eco"><Words text="Our Group Ecosystem" /></h2>
        <p className="lead">{about.ecosystemIntro}</p>
        <table className="eco" data-charge>
          <thead><tr><th scope="col">Company</th><th scope="col">Specialisation</th></tr></thead>
          <tbody>{about.companies.map((c) => (
            <tr key={c.name}><td data-label="Company"><strong>{c.name}</strong></td><td data-label="Specialisation">{c.spec}</td></tr>
          ))}</tbody>
        </table>
      </Act>
      <section className="scene presence" data-scene="presence" data-tour aria-labelledby="presence">
        <div className="container stage">
          <h2 id="presence"><Words text="Our Global Presence" /></h2>
          <div className="stops">
            {about.regions.map((r) => (
              <article key={r.country}>
                <p className="country">{r.country}</p>
                <h3>{r.role}</h3>
                <p>{r.text}</p>
              </article>
            ))}
          </div>
          <div className="hubs" aria-hidden="true">
            {about.regions.map((r) => <span key={r.country} className="hub" data-hub><span>{r.country}</span></span>)}
            <span className="comet" data-comet />
          </div>
        </div>
      </section>
      <Act scene="gem" colour="#ffa62e" label="why">
        <h2 id="why"><Words text="Why ALAM CAPITALS?" /></h2>
        <ul className="caps cuts" data-charge>{about.reasons.map((r, k) => <li key={r} style={css({ "--k": k })}><span>{r}</span></li>)}</ul>
        <WhatsAppCta about="partnership">Partner With Us</WhatsAppCta>
      </Act>
    </div>
  );
}
