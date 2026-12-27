import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Hero from "@/components/Hero";
import Lotus from "@/components/Lotus";
import { WhatsAppCta } from "@/components/WhatsApp";
import JsonLd from "@/components/JsonLd";
import { pageGraphs } from "@/lib/seo";
import Words from "@/components/Words";
import { irairf, research } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "Research: IRAIRF Partnership in AI and Robotics | ALAM CAPITALS" },
  description: "Research partnership with IRAIRF in artificial intelligence, robotics and quantum computing. Register for the Research Program, an internship or the Malaysia chapter.",
  alternates: { canonical: "/research" },
};

/** The form the light field takes and its petal colour, for each paragraph and then for each registration. */
const TEXT: [scene: string, colour: string][] = [["qubit", "#feed2b"], ["tree", "#6fdc55"]];
const JOIN: [scene: string, layout: string, colour: string][] = [["arm", "synapse", "#6fb0ff"], ["launch", "climb", "#ffa62e"], ["malaysia", "meet", "#ff6a5f"]];
const css = (v: Record<string, string | number>) => v as CSSProperties;

/** Text whose "[...]" parts link to the foundation's website. */
function Linked({ text }: { text: string }) {
  return text.split(/\[([^\]]+)\]/).map((t, i) => (i % 2
    ? <a key={i} href={irairf.url} target="_blank" rel="noopener noreferrer">{t}<span className="visually-hidden"> (opens in a new tab)</span></a>
    : t));
}

export default function Research() {
  return (
    <div data-mark>
      <JsonLd data={pageGraphs.research} />
      <Hero scene="reach" title={research.h1}>
        <ul className="join-now">{research.joins.map((j, i) => <li key={j.anchor} style={css({ "--c": JOIN[i][2] })}><WhatsAppCta about={j.anchor}>{j.cta}</WhatsAppCta></li>)}</ul>
      </Hero>
      <div className="acts">
        <nav className="rail" aria-label="Ways to take part" data-spy>
          <ol>{research.joins.map((j, i) => <li key={j.anchor} style={css({ "--c": JOIN[i][2] })}><a href={`#${j.anchor}`}><span>{j.title}</span></a></li>)}</ol>
        </nav>
        {research.text.map((t, i) => (
          <section key={t} className={`scene act${i % 2 ? " flip" : ""}`} data-scene={TEXT[i][0]} style={css({ "--c": TEXT[i][1] })}>
            <div className="container"><Lotus id={`still-${TEXT[i][0]}`} className="glyph" stem="#7bc46a" /><div className="act-copy"><p className="lead wide"><Linked text={t} /></p></div></div>
          </section>
        ))}
        {research.joins.map((j, i) => {
          const [scene, layout, colour] = JOIN[i];
          return (
            <section key={j.anchor} id={j.anchor} className={`scene act join${i % 2 ? " flip" : ""}`} data-scene={scene} aria-labelledby={`${j.anchor}-h`} style={css({ "--c": colour })}>
              <div className="container"><Lotus id={`still-${scene}`} className="glyph" stem="#7bc46a" /><div className="act-copy">
                <h2 id={`${j.anchor}-h`}><Words text={j.title} /></h2>
                <ul className={`caps ${layout}`} data-charge>{j.points.map((p, k) => <li key={p} style={css({ "--k": k })}><span>{p}</span></li>)}</ul>
                <WhatsAppCta about={j.anchor} major>{j.cta}</WhatsAppCta>
              </div></div>
            </section>
          );
        })}
        {research.people.map((p) => (
          <section key={p.anchor} id={p.anchor} className="scene act flip" data-scene="chapter" aria-labelledby={`${p.anchor}-h`} style={css({ "--c": "#feed2b" })}>
            <div className="container">
              <div className="portrait"><img src={p.photo} alt={`Portrait of ${p.name}`} width={600} height={600} loading="lazy" decoding="async" /></div>
              <div className="act-copy">
                <h2 id={`${p.anchor}-h`}><Words text={p.name} /></h2>
                <p className="subtitle">{p.role}</p>
                <p className="lead">{p.text}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
