import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Hero from "@/components/Hero";
import ProductArt from "@/components/ProductArt";
import { WhatsAppCta } from "@/components/WhatsApp";
import JsonLd from "@/components/JsonLd";
import { pageGraphs } from "@/lib/seo";
import Words from "@/components/Words";
import { products, productsPage, type ProductCode } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "AI Products: iQAudi, tracle.ai, Video Analytics | ALAM CAPITALS" },
  description: "AI products: tracle.ai recruitment, iQAudi cyber security and audit, dengue early identification research, video analytics and software testing.",
  alternates: { canonical: "/products" },
};

/** Per product: the form the light field takes, how its capabilities are laid out, and its petal colour. */
const LOOK: Record<ProductCode, [scene: string, layout: string, colour: string]> = {
  tracle: ["crowd", "match", "#6fb0ff"],
  iqaudi: ["vault", "vault", "#feed2b"],
  dengue: ["vitals", "vitals", "#ff6a5f"],
  video: ["vision", "detect", "#6fdc55"],
  testing: ["suite", "suite", "#ffa62e"],
};
const newTab = { target: "_blank", rel: "noopener noreferrer" };
const NewTab = () => <span className="visually-hidden"> (opens the product website in a new tab)</span>;
const tone = (c: string) => ({ "--c": c }) as CSSProperties;

export default function Products() {
  return (
    <div data-mark>
      <JsonLd data={pageGraphs.products} />
      <Hero scene="network" title={productsPage.h1}>
        <p>{productsPage.intro}</p>
        <nav aria-label="Products">
          <ul className="prod-index">{products.map((p) => <li key={p.anchor}>{p.url ? <a href={p.url} {...newTab}><span className="ext">{p.name}</span><NewTab /></a> : <a href={`#${p.anchor}`}>{p.name}</a>}</li>)}</ul>
        </nav>
      </Hero>
      <div className="acts">
        <nav className="rail" aria-label="Products on this page" data-spy>
          <ol>{products.map((p) => <li key={p.anchor} style={tone(LOOK[p.anchor][2])}><a href={`#${p.anchor}`}><span>{p.name}</span></a></li>)}</ol>
        </nav>
        {products.map((p, i) => {
          const [scene, layout, colour] = LOOK[p.anchor];
          const actions = (
            <div className="actions">
              {p.actions.map((a, k) => a.href
                ? <a key={a.href} className={`btn${k ? " secondary" : ""}`} href={a.href} {...newTab}><span className="ext">{a.label}</span><NewTab /></a>
                : <WhatsAppCta key={a.label} about={p.anchor} secondary={k > 0}>{a.label}</WhatsAppCta>)}
            </div>
          );
          return (
            <section key={p.anchor} id={p.anchor} className={`scene act prod${i % 2 ? " flip" : ""}`} data-scene={scene} aria-label={p.name} style={tone(colour)}>
              {/* Pointer shortcut over the picture. Keyboards and screen readers get the same link from the name and the button. */}
              {p.url ? <a className="act-hit" href={p.url} {...newTab} tabIndex={-1} aria-hidden="true"><span className="ext">Visit {p.name}</span></a> : null}
              <div className="container"><div className="act-copy">
                <ProductArt code={p.anchor} />
                {p.status ? <span className="badge">{p.status}</span> : null}
                <h2>{p.url ? <a href={p.url} {...newTab}><Words text={p.name} /><NewTab /></a> : <Words text={p.name} />}</h2>
                <p className="subtitle">{p.subtitle}</p>
                {p.text.map((t) => <p key={t} className="copy">{t}</p>)}
                {/* A product with its own website shows the link straight under its description, before the long lists. */}
                {p.url ? actions : null}
                <h3>{p.capsLabel}</h3>
                <ul className={`caps ${layout}`} data-charge>{p.caps.map((c, k) => <li key={c} style={{ "--k": k } as CSSProperties}><span>{c}</span></li>)}</ul>
                {p.audience ? (<><h3>Designed for</h3><p className="copy">{p.audience}</p></>) : null}
                {p.qualification ? <p className="note">{p.qualification}</p> : null}
                {p.url ? null : actions}
              </div></div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
