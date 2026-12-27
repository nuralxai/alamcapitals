import type { Metadata } from "next";
import Glyph from "@/components/Glyphs";
import Hero from "@/components/Hero";
import { WhatsAppCta } from "@/components/WhatsApp";
import JsonLd from "@/components/JsonLd";
import { pageGraphs } from "@/lib/seo";
import Words from "@/components/Words";
import { services, servicesPage } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "Services: Cloud, AI, Software and Cyber Security | ALAM CAPITALS" },
  description: "Cloud migration, AI consulting, software engineering, cyber security and SOC, program management, forward deployed engineering and managed IT services.",
  alternates: { canonical: "/services" },
};

/** Per service: the form the light field takes, how its capabilities are laid out, and its petal colour. */
const LOOK: Record<string, [scene: string, layout: string, colour: string]> = {
  "cloud-migration": ["cloud", "lift", "#6fb0ff"],
  "emerging-technology": ["brain", "synapse", "#feed2b"],
  "software-engineering": ["code", "editor", "#6fdc55"],
  "cyber-security": ["shield", "radar", "#ff6a5f"],
  "project-management": ["plan", "gantt", "#ffa62e"],
  "forward-deployed-engineering": ["links", "dock", "#9fdc8f"],
  "managed-it": ["orbits", "board", "#6fb0ff"],
};

export default function Services() {
  const index = (
    <ol>{services.map((s) => <li key={s.anchor} style={{ "--c": LOOK[s.anchor][2] } as React.CSSProperties}><a href={`#${s.anchor}`}><span>{s.title}</span></a></li>)}</ol>
  );
  return (
    <div data-mark>
      <JsonLd data={pageGraphs.services} />
      <Hero scene="helix" title={servicesPage.h1}><p>{servicesPage.intro}</p></Hero>
      <div className="acts">
        <nav className="rail" aria-label="Services on this page" data-spy>{index}</nav>
        <div className="scene container"><details className="jump"><summary>Jump to a service</summary><nav aria-label="Jump to a service">{index}</nav></details></div>
        {services.map((s, i) => {
          const [scene, layout, colour] = LOOK[s.anchor];
          return (
            <section key={s.anchor} id={s.anchor} className={`scene act${i % 2 ? " flip" : ""}`} data-scene={scene} aria-labelledby={`${s.anchor}-h`} style={{ "--c": colour } as React.CSSProperties}>
              <div className="container"><div className="act-copy">
                <Glyph name={s.anchor} />
                <h2 id={`${s.anchor}-h`}><Words text={`${i + 1}. ${s.title}`} /></h2>
                <p className="lead">{s.text}</p>
                <h3>Our capabilities</h3>
                <ul className={`caps ${layout}`} data-charge>{s.caps.map((c, k) => <li key={c} style={{ "--k": k } as React.CSSProperties}><span>{c}</span></li>)}</ul>
                <WhatsAppCta about={s.anchor}>Enquire about {s.title}</WhatsAppCta>
              </div></div>
            </section>
          );
        })}
      </div>
      <section className="scene finale" data-scene="lotus-center"><div className="container"><WhatsAppCta>Discuss Your Technology Requirements</WhatsAppCta></div></section>
    </div>
  );
}
