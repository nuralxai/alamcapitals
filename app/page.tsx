import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import Glyph from "@/components/Glyphs";
import Hero from "@/components/Hero";
import IndustryArt from "@/components/IndustryArt";
import { WhatsAppCta } from "@/components/WhatsApp";
import JsonLd from "@/components/JsonLd";
import { pageGraphs } from "@/lib/seo";
import Words from "@/components/Words";
import { allocation, home, offer, offerOpen, percent, site, usd } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FIELDS = ["blue", "green", "yellow", "orange", "red", "leaf"];

export default function Home() {
  const statement = home.intro.slice(1), total = statement.join(" ").split(" ").length;
  let from = 0;
  return (
    <>
      <JsonLd data={pageGraphs.home} />
      <Hero scene="lotus" title={home.h1} full>
        <p className="strap">{site.strapline}</p>
        <p>{home.intro[0]}</p>
        <div className="actions">
          <Link className="btn" href="/services">Explore Our Services</Link>
          <WhatsAppCta secondary>Connect With Us</WhatsAppCta>
        </div>
      </Hero>

      <section className="scene statement" data-scene="mind" data-progress style={{ "--n": total } as CSSProperties}>
        <div className="container pin">
          {statement.map((p) => { const f = from; from += p.split(" ").length; return <p key={p} style={{ "--from": f } as CSSProperties}><Words text={p} /></p>; })}
        </div>
      </section>

      <section className="scene expertise" data-scene="strands" aria-labelledby="expertise">
        <div className="container">
          <h2 id="expertise" className="reveal">Our Core Expertise</h2>
          <div className="cores">
            {home.expertise.map((e, i) => (
              <div key={e.title} className="cell">
                <article className={`core field ${FIELDS[i]}`} data-tilt>
                  <span className="flood" aria-hidden="true" />
                  <Glyph name={e.anchor} />
                  <h3><Link href={`/services#${e.anchor}`}>{e.title}</Link></h3>
                  <p>{e.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="paper industries" aria-labelledby="industries">
        <div className="container"><h2 id="industries" className="reveal">Industries We Serve</h2></div>
        <ul className="prism" data-prism>{home.industries.map((name, i) => <li key={name} className={i ? undefined : "on"}><IndustryArt i={i} /><span className="name">{name}</span></li>)}</ul>
      </section>

      {offerOpen ? <section className="scene offer-strip" data-scene="wave" aria-labelledby="offering">
        <div className="container">
          <p className="strap">{offer.company}</p>
          <h2 id="offering"><Words text="Calling Angel Investors" /></h2>
          <ul className="reel">
            {[[usd(offer.step), "minimum investment"], [`× ${offer.step.toLocaleString("en-US")}`, `in multiples of ${usd(offer.step)}`], [percent(allocation(offer.step)), `allocation per ${usd(offer.step)}`], [percent(offer.dilution), "available for dilution"], [usd(offer.raise), "total fundraising target"]]
              .map(([figure, label]) => <li key={label}><strong>{figure}</strong><span>{label}</span></li>)}
          </ul>
          <div className="actions"><Link className="btn" href="/investors">See the angel round</Link></div>
          <p className="fine">{offer.status}</p>
        </div>
      </section> : null}

      <section className="scene closing" data-scene="lotus-center" aria-labelledby="consult">
        <div className="container">
          <h2 id="consult">{home.ctaTitle}</h2>
          <p>{home.ctaText}</p>
          <div className="actions"><WhatsAppCta about="consultation">Schedule a Consultation</WhatsAppCta></div>
        </div>
      </section>
    </>
  );
}
