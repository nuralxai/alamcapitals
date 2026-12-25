import type { Metadata } from "next";
import { contact, site } from "@/lib/content";
import Hero from "@/components/Hero";
import { TowerDay } from "@/components/TowerLights";
import { WhatsAppCta } from "@/components/WhatsApp";
import Words from "@/components/Words";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact ALAM CAPITALS LIMITED in Kuala Lumpur about business enquiries, technology partnerships, or investment and strategic collaboration.",
  alternates: { canonical: "/contact-us" },
};

export default function Contact() {
  return (
    <>
      <Hero scene="signal" title={contact.h1}>
        <p>{contact.intro}</p>
        <div className="actions"><WhatsAppCta /></div>
      </Hero>
      <section className="horizon" aria-labelledby="hq">
        <TowerDay />
        <div className="container">
          <div className="hq-card">
            <h2 id="hq">Corporate Headquarters</h2>
            <address>
              <strong>{site.name}</strong>
              {site.address.map((l) => <span key={l}>{l}</span>)}
            </address>
            <WhatsAppCta />
          </div>
        </div>
      </section>
      <section className="scene purposes" data-scene="wave" aria-labelledby="talk">
        <div className="container">
          <h2 id="talk" className="visually-hidden">What would you like to talk about?</h2>
          <div className="regions">
            {contact.purposes.map((p) => (
              <article key={p.title} data-tilt>
                <h3><Words text={p.title} /></h3>
                <p>{p.text}</p>
                <WhatsAppCta about={p.about} plain />
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
