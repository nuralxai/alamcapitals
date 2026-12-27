import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Hero from "@/components/Hero";
import Lotus from "@/components/Lotus";
import ShareForm from "@/components/ShareForm";
import { WhatsAppIcon } from "@/components/WhatsApp";
import Words from "@/components/Words";
import { offer, site, usd } from "@/lib/content";

const total = usd(offer.price * offer.shares), minimum = usd(offer.price * offer.lot), count = offer.shares.toLocaleString("en-US");

export const metadata: Metadata = {
  title: { absolute: `${offer.company}: ${usd(offer.price)} / Share, Proposed Share Offering` },
  description: `${minimum} minimum investment. ${count} shares offered for ${offer.equity} proposed equity. ${total} total fundraising target. Subject to legal and regulatory confirmation.`,
  alternates: { canonical: "/invest" },
  // Reached by its link and from the lower part of the site, not from search.
  robots: { index: false, follow: true },
};

/** The storyboard after the opening scene: the form the light field takes, its petal colour and the words. */
const STORY: { id: string; scene: string; colour: string; figure: string; label: string; text: string; lots?: number[] }[] = [
  { id: "minimum", scene: "ten", colour: "#6fb0ff", figure: minimum, label: "Minimum investment", text: `You start with ${offer.lot} shares at ${usd(offer.price)} each. From there, shares are taken up in tens.`, lots: [10, 20, 30, 40] },
  { id: "shares", scene: "shares", colour: "#6fdc55", figure: count, label: "Shares offered", text: `That is the whole proposed offering. Every share has the same price, ${usd(offer.price)}.` },
  { id: "equity", scene: "tenth", colour: "#ffa62e", figure: offer.equity, label: "Proposed equity", text: `Together, the ${count} shares stand for a proposed ${offer.equity} of ${offer.company}.` },
  { id: "target", scene: "target", colour: "#ff6a5f", figure: total, label: "Total fundraising target", text: `${count} shares at ${usd(offer.price)} each make up the full amount we aim to raise.` },
  { id: "journey", scene: "leap", colour: "#9fdc8f", figure: offer.year, label: "Towards the LEAP Market", text: offer.journey },
];
const PARTICULARS = [
  ["Total shares offered", count], ["Equity offered", offer.equity], ["Price per share", usd(offer.price)], ["Minimum subscription", `${offer.lot} shares`],
  ["Minimum investment", minimum], ["Total fundraising target", total], ["Subscription multiples", "10, 20, 30, 40 shares, etc."],
];
const css = (v: Record<string, string | number>) => v as CSSProperties;
const Count = ({ n }: { n: number }) => <p className="slate"><span className="visually-hidden">Scene </span>{n}<span aria-hidden="true"> / </span><span className="visually-hidden"> of </span>{STORY.length + 1}</p>;

export default function Invest() {
  const share = `https://wa.me/?text=${encodeURIComponent(`${offer.company}: ${usd(offer.price)} / share, ${minimum} minimum investment. ${offer.status}\n${site.origin}/invest`)}`;
  return (
    <div className="invest">
      <Hero scene="coin" title={`${usd(offer.price)} / share`} full>
        <p className="strap">{offer.company}</p>
        <p className="lead">{minimum} minimum investment. {offer.journey}</p>
        <div className="actions">
          <a className="btn" href="#register">Register</a>
          <a className="btn wa-btn secondary" href={share} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Share on WhatsApp<span className="visually-hidden"> (opens in a new tab)</span></a>
        </div>
        <p className="fine">{offer.status}</p>
      </Hero>
      <div className="acts">
        <nav className="rail" aria-label="Storyboard" data-spy>
          <ol>{STORY.map((s) => <li key={s.id} style={css({ "--c": s.colour })}><a href={`#${s.id}`}><span>{s.label}</span></a></li>)}<li style={css({ "--c": "#feed2b" })}><a href="#register"><span>Register</span></a></li></ol>
        </nav>
        {STORY.map((s, i) => (
          <section key={s.id} id={s.id} className={`scene act frame${i % 2 ? "" : " flip"}`} data-scene={s.scene} aria-labelledby={`${s.id}-h`} style={css({ "--c": s.colour })}>
            <div className="container"><Lotus id={`still-${s.scene}`} className="glyph" stem="#7bc46a" /><div className="act-copy">
              <Count n={i + 2} />
              <h2 id={`${s.id}-h`}><span className="figure"><Words text={s.figure} /></span> <span className="label"><Words text={s.label} /></span></h2>
              <p className="lead">{s.text}</p>
              {s.lots ? <ul className="caps lot-list" data-charge>{s.lots.map((n) => <li key={n}><span>{n} shares</span> <strong>{usd(n * offer.price)}</strong></li>)}</ul> : null}
            </div></div>
          </section>
        ))}
        <section id="register" className="scene register" data-scene="wave" aria-labelledby="register-h">
          <div className="container">
            <h2 id="register-h"><Words text="Subscription registration" /></h2>
            <div className="register-grid">
              <ShareForm />
              <div className="terms">
                <h3>The proposed offering</h3>
                <dl>{PARTICULARS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <h3 id="notes">Please read before you register</h3>
                <ul className="list">{offer.notes.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
