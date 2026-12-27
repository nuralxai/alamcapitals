"use client";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { allocation, offer, percent, usd } from "@/lib/content";
import { countries } from "@/lib/countries";
import { check, type Errors, type Field } from "@/lib/registration";

const QUICK = [1, 2, 5, 10, 25].map((k) => k * offer.step);

/** Registration for angel investors. It is a plain form post: the server saves it and answers with the visitor's WhatsApp chat, filled in. */
export default function ShareForm({ review = false }: { review?: boolean }) {
  const [amount, setAmount] = useState(String(offer.step));
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const n = /^\d+$/.test(amount) ? Number(amount) : 0;
  const valid = n >= offer.step && n <= offer.raise && n % offer.step === 0;

  function pick(v: number) { setAmount(String(Math.min(offer.raise, Math.max(offer.step, v)))); setErrors(({ amount: _, ...rest }) => rest); setOpened(false); }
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
        <label htmlFor="r-amount">Investment in US dollars</label>
        <div className="stepper">
          <button type="button" aria-label={`${usd(offer.step)} less`} disabled={n <= offer.step} onClick={() => pick((Math.ceil(n / offer.step) - 1) * offer.step)}>−</button>
          <input {...props("amount", "r-amount-hint")} type="number" inputMode="numeric" min={offer.step} max={offer.raise} step={offer.step} value={amount} onChange={(e) => setAmount(e.target.value)} />
          <button type="button" aria-label={`${usd(offer.step)} more`} disabled={n >= offer.raise} onClick={() => pick((Math.floor(n / offer.step) + 1) * offer.step)}>+</button>
        </div>
        <div className="quick" role="group" aria-label="Common choices">{QUICK.map((q) => <button key={q} type="button" aria-pressed={n === q} onClick={() => pick(q)}>{q.toLocaleString("en-US")}</button>)}</div>
        <span className="hint" id="r-amount-hint">{usd(offer.step)} and multiples of that.</span>
        {error("amount")}
        <output className="total" htmlFor="r-amount"><span>Proposed allocation{valid ? ` for ${usd(n)}` : ""}</span><strong>{valid ? percent(allocation(n)) : "–"}</strong></output>
      </div>
      {row("name", "Full name", <input {...props("name")} autoComplete="name" maxLength={100} />)}
      {row("email", "Email", <input {...props("email")} type="email" autoComplete="email" maxLength={254} />)}
      {row("phone", "Phone / WhatsApp", <input {...props("phone")} type="tel" autoComplete="tel" placeholder="+60 …" maxLength={30} />)}
      {row("country", "Country", <select {...props("country")} autoComplete="country-name" defaultValue=""><option value="">Select a country</option>{countries.map(([code, c]) => <option key={code}>{c}</option>)}</select>)}
      <div className="row wide">
        <label className="agree"><input {...props("agree")} type="checkbox" value="yes" /><span>I have read the <a href="#notes">notes on this page</a>. I understand that the offering is proposed and that registering is not a payment, an allocation or a contract.</span></label>
        {error("agree")}
      </div>
      <div className="row wide">
        <div className="notice" id="data-notice">
          <p><strong>Your personal data.</strong> {offer.company} will keep your name, email, phone number, country and investment amount to handle your registration and contact you about it. Only our team and those who help us with the offering see them. All fields are needed to register. To see, correct or delete your details, or withdraw your consent, message us on <a href="/whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>. <a href="#privacy">Privacy Policy</a></p>
          <details><summary>Bahasa Malaysia</summary><p lang="ms">{offer.company} akan menyimpan nama, e-mel, nombor telefon, negara dan jumlah pelaburan anda untuk menguruskan pendaftaran anda dan menghubungi anda mengenainya. Hanya pasukan kami dan pihak yang membantu kami dengan tawaran ini boleh melihatnya. Semua ruangan perlu diisi untuk mendaftar. Untuk melihat, membetulkan atau memadam butiran anda, atau menarik balik persetujuan anda, hubungi kami melalui WhatsApp.</p></details>
        </div>
        <label className="agree"><input {...props("consent", "data-notice")} type="checkbox" value="yes" /><span>I agree that {offer.company} may keep and use my details as described above.</span></label>
        {error("consent")}
      </div>
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="leave_empty" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="row wide">
        <button className="btn wa-btn" type="submit" disabled={review}><WhatsAppIcon />Register on WhatsApp</button>
        <p className="hint" role="status">{review
          ? <><strong>Switched off in this draft.</strong> Once the offering is open, this button sends us the registration and opens WhatsApp with the details filled in.</>
          : opened
          ? <><strong>One more step:</strong> press send in WhatsApp, so that we can reply to you there. If WhatsApp did not open, press the button again.</>
          : <>This sends us your registration and opens WhatsApp with your details filled in, ready for you to press send.</>}</p>
      </div>
    </form>
  );
}
