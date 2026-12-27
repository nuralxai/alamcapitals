"use client";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { offer, usd } from "@/lib/content";
import { countries } from "@/lib/countries";
import { check, type Errors, type Field } from "@/lib/registration";

const QUICK = [10, 20, 30, 40, 100];

/** Registration for the share offering. It is a plain form post: the server answers with the visitor's WhatsApp chat, filled in. */
export default function ShareForm({ review = false }: { review?: boolean }) {
  const [shares, setShares] = useState(String(offer.lot));
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const n = /^\d+$/.test(shares) ? Number(shares) : 0;
  const valid = n >= offer.lot && n <= offer.shares && n % offer.lot === 0;

  function pick(v: number) { setShares(String(Math.min(offer.shares, Math.max(offer.lot, v)))); setErrors(({ shares: _, ...rest }) => rest); setOpened(false); }
  function submit(e: FormEvent<HTMLFormElement>) {
    if (review) { e.preventDefault(); return; }
    const data = new FormData(e.currentTarget), r = check((f) => String(data.get(f) ?? ""));
    if (r.ok) { setErrors({}); setOpened(true); return; } // the browser posts the form to a new tab
    e.preventDefault(); setErrors(r.errors); setOpened(false);
    form.current?.querySelector<HTMLElement>(`[name="${Object.keys(r.errors)[0]}"]`)?.focus();
  }
  // A corrected field drops its message; the rest are checked again on submit.
  const edited = (e: FormEvent<HTMLFormElement>) => { const { name } = e.target as HTMLInputElement; setOpened(false); setErrors((old) => ({ ...old, [name]: undefined })); };
  const props = (f: Field, hint?: string) => ({ id: `r-${f}`, name: f, required: true, "aria-invalid": !!errors[f], "aria-describedby": [hint, errors[f] && `r-${f}-err`].filter(Boolean).join(" ") || undefined });
  const row = (f: Field, label: string, input: ReactNode) => <div className="row"><label htmlFor={`r-${f}`}>{label}</label>{input}{error(f)}</div>;
  const error = (f: Field) => errors[f] ? <span className="err" id={`r-${f}-err`}>{errors[f]}</span> : null;

  return (
    <form ref={form} className="share-form" action="/investors/register" method="post" target="_blank" rel="noopener" noValidate onSubmit={submit} onChange={edited}>
      <div className="row lots">
        <label htmlFor="r-shares">Number of shares</label>
        <div className="stepper">
          <button type="button" aria-label={`${offer.lot} fewer shares`} disabled={n <= offer.lot} onClick={() => pick((Math.ceil(n / offer.lot) - 1) * offer.lot)}>−</button>
          <input {...props("shares", "r-shares-hint")} type="number" inputMode="numeric" min={offer.lot} max={offer.shares} step={offer.lot} value={shares} onChange={(e) => setShares(e.target.value)} />
          <button type="button" aria-label={`${offer.lot} more shares`} disabled={n >= offer.shares} onClick={() => pick((Math.floor(n / offer.lot) + 1) * offer.lot)}>+</button>
        </div>
        <div className="quick" role="group" aria-label="Common choices">{QUICK.map((q) => <button key={q} type="button" aria-pressed={n === q} onClick={() => pick(q)}>{q}</button>)}</div>
        <span className="hint" id="r-shares-hint">In tens, from {offer.lot} shares.</span>
        {error("shares")}
        <output className="total" htmlFor="r-shares"><span>Total at {usd(offer.price)} per share</span><strong>{valid ? usd(n * offer.price) : "–"}</strong></output>
      </div>
      {row("name", "Full name", <input {...props("name")} autoComplete="name" maxLength={100} />)}
      {row("email", "Email", <input {...props("email")} type="email" autoComplete="email" maxLength={254} />)}
      {row("phone", "Phone / WhatsApp", <input {...props("phone")} type="tel" autoComplete="tel" placeholder="+60 …" maxLength={30} />)}
      {row("country", "Country", <select {...props("country")} autoComplete="country-name" defaultValue=""><option value="">Select a country</option>{countries.map(([code, c]) => <option key={code}>{c}</option>)}</select>)}
      <div className="row wide">
        <label className="agree"><input {...props("agree")} type="checkbox" value="yes" /><span>I have read the <a href="#notes">notes on this page</a>. I understand that the offering is proposed and that registering is not a payment or a contract.</span></label>
        {error("agree")}
      </div>
      <div className="row wide">
        <button className="btn wa-btn" type="submit" disabled={review}><WhatsAppIcon />Register on WhatsApp</button>
        <p className="hint" role="status">{review
          ? <><strong>Switched off in this draft.</strong> Once the offering is open, this button opens WhatsApp with the details filled in, and the investor presses send. This website does not store them.</>
          : opened
          ? <><strong>One more step:</strong> press send in WhatsApp. We only receive your registration once you send it. If WhatsApp did not open, press the button again.</>
          : <>WhatsApp opens with your details filled in, and you press send. This website does not store them. <a href="#privacy">Privacy Policy</a></>}</p>
      </div>
    </form>
  );
}
