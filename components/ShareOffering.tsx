import type { CSSProperties } from "react";
import Hero from "@/components/Hero";
import Lotus from "@/components/Lotus";
import ShareForm from "@/components/ShareForm";
import { WhatsAppIcon } from "@/components/WhatsApp";
import Words from "@/components/Words";
import { allocation, offer, offerNotes, percent, site, usd } from "@/lib/content";

const unit = usd(offer.step), each = percent(allocation(offer.step)), all = percent(offer.dilution), total = usd(offer.raise);

/** The storyboard after the opening scene: the form the light field takes, its petal colour and the words. */
const STORY: { id: string; scene: string; colour: string; figure: string; label: string; text: string; lots?: number[] }[] = [
  { id: "minimum", scene: "ten", colour: "#6fb0ff", figure: unit, label: "And multiples of that", text: `You start with ${unit}. From there, you invest in steps of ${unit}.` },
  { id: "allocation", scene: "units", colour: "#6fdc55", figure: each, label: `Allocation per ${unit}`, text: `Every ${unit} stands for a proposed ${each} of ${offer.company}. The more you invest, the larger your allocation.`, lots: [1, 5, 10, 50].map((k) => k * offer.step) },
  { id: "dilution", scene: "fifth", colour: "#ffa62e", figure: all, label: "Available for dilution", text: `A proposed ${all} of ${offer.company} is set aside for angel investors as a group.` },
  { id: "target", scene: "target", colour: "#ff6a5f", figure: total, label: "Total fundraising target", text: `This is the full amount we aim to raise from angel investors for the ${all}.` },
  { id: "journey", scene: "leap", colour: "#9fdc8f", figure: offer.year, label: "Towards the LEAP Market", text: offer.journey },
];
const PARTICULARS = [
  ["Open to", "Angel investors"], ["Minimum investment", unit], ["Investment multiples", unit], [`Allocation per ${unit}`, each],
  ["Available for dilution", all], ["Total fundraising target", total],
];
const css = (v: Record<string, string | number>) => v as CSSProperties;
const Count = ({ n }: { n: number }) => <p className="slate"><span className="visually-hidden">Scene </span>{n}<span aria-hidden="true"> / </span><span className="visually-hidden"> of </span>{STORY.length + 1}</p>;

/** The call for angel investors. `review` shows it as a draft: marked as not open, with registration and sharing switched off. */
export default function ShareOffering({ review = false }: { review?: boolean }) {
  const share = `https://wa.me/?text=${encodeURIComponent(`${offer.company} is calling angel investors. Investments of ${usd(offer.step)} and multiples of that, with ${percent(offer.dilution)} available for dilution. ${offer.status}\n${site.origin}/investors`)}`;
  return (
    <div className="invest">
      {review ? <p className="draft-bar"><strong>Draft for regulatory review.</strong> This offering is not open. No registrations or payments are accepted.</p> : null}
      <Hero scene="coin" title="Calling angel investors" full>
        <p className="strap">{offer.company}</p>
        <p className="lead">Investments of {usd(offer.step)} and multiples of that. {offer.journey}</p>
        <div className="actions">
          <a className="btn" href="#register">Register</a>
          {review ? null : <a className="btn wa-btn secondary" href={share} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Share on WhatsApp<span className="visually-hidden"> (opens in a new tab)</span></a>}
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
              {s.lots ? <ul className="caps lot-list" data-charge>{s.lots.map((n) => <li key={n}><span>{usd(n)}</span> <strong>{percent(allocation(n))}</strong></li>)}</ul> : null}
            </div></div>
          </section>
        ))}
        <section id="register" className="scene register" data-scene="wave" aria-labelledby="register-h">
          <div className="container">
            <h2 id="register-h"><Words text="Register as an angel investor" /></h2>
            <div className="register-grid">
              <ShareForm review={review} />
              <div className="terms">
                <h3>The proposed offering</h3>
                <dl>{PARTICULARS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <h3 id="notes">Please read before you register</h3>
                <ul className="list">{offerNotes.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
