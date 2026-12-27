// Structured data for search engines and AI answer engines. Everything is built from lib/content.ts, so it cannot drift from the page text.
import { about, contact, home, irairf, products, research, services, site } from "./content";

const url = (path = "") => site.origin + path;
const ORG = url("/#organization"), SITE = url("/#website");
export const faq = [
  { q: "What does ALAM CAPITALS LIMITED do?", a: `${about.intro[0]} ${about.intro[1]}` },
  { q: "Where is ALAM CAPITALS LIMITED based?", a: `The headquarters are at ${site.address.join(", ")}, Malaysia. ${about.regions.map((r) => `${r.country}: ${r.role}.`).join(" ")}` },
  { q: "Which services does ALAM CAPITALS offer?", a: `${services.map((s) => s.title).join("; ")}.` },
  { q: "Which products does ALAM CAPITALS develop?", a: `${products.map((p) => `${p.name} (${p.subtitle})`).join("; ")}.` },
  { q: "What is iQAudi?", a: products.find((p) => p.anchor === "iqaudi")!.text.join(" ") },
  { q: "Which industries does ALAM CAPITALS serve?", a: `${home.industries.join(", ")}.` },
  { q: "How can I contact ALAM CAPITALS?", a: "Use the Chat on WhatsApp button on this website. Each service and product page opens the chat with a message about that topic." },
];

const crumbs = (items: [string, string][]) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path) })) });
const page = (type: string, path: string, name: string, description: string, extra: object = {}) => ({
  "@type": type, "@id": url(path) + "#page", url: url(path), name, description, inLanguage: "en", isPartOf: { "@id": SITE }, about: { "@id": ORG }, primaryImageOfPage: { "@id": url("/#logo") },
  breadcrumb: path === "/" ? undefined : crumbs([["Home", "/"], [name, path]]), ...extra,
});

/** Company and website: on every page. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": ORG, name: site.name, alternateName: ["ALAM CAPITALS", "ALAM Capitals"], url: url("/"), slogan: site.strapline, description: site.summary,
      logo: { "@type": "ImageObject", "@id": url("/#logo"), url: url("/logo.png"), contentUrl: url("/logo.png"), width: 512, height: 512, caption: `${site.name} logo` },
      image: { "@id": url("/#logo") },
      address: { "@type": "PostalAddress", streetAddress: site.address.slice(0, 2).join(", "), addressLocality: site.address[2], addressRegion: site.address[3], addressCountry: "MY" },
      areaServed: "Worldwide",
      knowsAbout: ["Artificial intelligence", "Cloud migration", "Software engineering", "Cyber security", "Managed IT services", "Program management"],
      subOrganization: about.companies.map((c) => ({ "@type": "Organization", name: c.name, description: c.spec })),
    },
    { "@type": "WebSite", "@id": SITE, url: url("/"), name: site.name, alternateName: "ALAM CAPITALS", description: site.summary, inLanguage: "en", publisher: { "@id": ORG } },
  ],
};

/** The Research page's text without its link marks. */
const researchText = research.text.map((t) => t.replace(/[[\]]/g, ""));
const FOUNDATION = { "@type": "Organization", "@id": irairf.url + "#organization", name: "Institute of Robotics and Artificial Intelligence Research Foundation", alternateName: irairf.short, url: irairf.url };

export const pageGraphs = {
  home: { "@context": "https://schema.org", ...page("WebPage", "/", site.name, site.summary) },
  services: {
    "@context": "https://schema.org",
    "@graph": [
      page("CollectionPage", "/services", "Services", "Cloud migration, AI consulting, software engineering, cyber security and SOC, program management, forward deployed engineering and managed IT services."),
      { "@type": "ItemList", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Service", "@id": url(`/services#${s.anchor}`), name: s.title, description: s.text, provider: { "@id": ORG }, serviceType: s.title, areaServed: "Worldwide", url: url(`/services#${s.anchor}`) } })) },
    ],
  },
  products: {
    "@context": "https://schema.org",
    "@graph": [
      page("CollectionPage", "/products", "Products", "AI products: tracle.ai recruitment, iQAudi cyber security and audit, dengue early identification research, video analytics and software testing."),
      { "@type": "ItemList", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "SoftwareApplication", "@id": url(`/products#${p.anchor}`), name: p.name, alternateName: p.subtitle, description: p.text[0], applicationCategory: "BusinessApplication", featureList: p.caps, creator: { "@id": ORG }, url: url(`/products#${p.anchor}`) } })) },
    ],
  },
  research: {
    "@context": "https://schema.org",
    "@graph": [
      page("WebPage", "/research", "Research", researchText[0], { headline: research.h1, mentions: [{ "@id": FOUNDATION["@id"] }] }),
      FOUNDATION,
      { "@type": "ItemList", name: "Ways to take part", itemListElement: research.joins.map((j, i) => ({ "@type": "ListItem", position: i + 1, name: j.cta, url: url(`/research#${j.anchor}`) })) },
      ...research.people.map((p) => ({ "@type": "Person", "@id": url(`/research#${p.anchor}`), name: p.name, description: `${p.role}. ${p.text}`, image: url(p.photo) })),
    ],
  },
  about: { "@context": "https://schema.org", ...page("AboutPage", "/about-us", "About Us", about.intro[0]) },
  contact: {
    "@context": "https://schema.org",
    "@graph": [
      page("ContactPage", "/contact-us", "Contact Us", contact.intro),
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  },
};

/** Plain-text summary for AI assistants (served at /llms.txt). No phone number or email on purpose. */
export function llmsText() {
  return `# ${site.name}

> ${site.summary}

${about.intro[0]}

## Pages
- [Home](${url("/")}): ${home.intro[0]}
- [About Us](${url("/about-us")}): vision, mission, group companies and global presence.
- [Research](${url("/research")}): partnership with the ${irairf.name}. ${research.joins.map((j) => j.cta).join("; ")}.
- [Services](${url("/services")}): ${services.map((s) => s.title).join("; ")}.
- [Products](${url("/products")}): ${products.map((p) => p.name).join(", ")}.
- [Contact Us](${url("/contact-us")}): headquarters address and WhatsApp chat.

## Facts
- Headquarters: ${site.address.join(", ")}, Malaysia.
- Group companies: ${about.companies.map((c) => `${c.name} (${c.spec})`).join("; ")}.
- Industries served: ${home.industries.join(", ")}.
- Contact: through the WhatsApp chat button on ${url("/contact-us")}. There is no enquiry form.

## Research: IRAIRF partnership
${researchText.join("\n\n")}

Foundation website: ${irairf.url}

${research.people.map((p) => `${p.name}, ${p.role}: ${p.text}`).join("\n\n")}

## Questions and answers
${faq.map((f) => `**${f.q}** ${f.a}`).join("\n\n")}
`;
}
