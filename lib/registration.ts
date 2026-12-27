// Checks an angel investor's registration. The form uses it in the browser and /investors/register uses it again on the server.
import { countries } from "./countries.ts";
import { offer, usd } from "./content.ts";

export type Registration = { name: string; email: string; phone: string; country: string; amount: number };
export type Field = keyof Registration | "agree" | "consent";
export type Errors = Partial<Record<Field, string>>;

const CONTROL = /[\u0000-\u001f\u007f]/;

export function check(get: (field: Field) => string): { ok: true; data: Registration } | { ok: false; errors: Errors } {
  const g = (f: Field) => get(f).trim(), errors: Errors = {};
  const name = g("name"), email = g("email"), phone = g("phone"), country = g("country"), amount = g("amount"), n = Number(amount);
  if (!name) errors.name = "Enter your full name."; else if (name.length > 100 || CONTROL.test(name)) errors.name = "Enter a name of up to 100 characters.";
  if (!email) errors.email = "Enter your email address."; else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address like name@example.com.";
  const digits = phone.replace(/\D/g, "").length;
  if (!phone) errors.phone = "Enter your phone or WhatsApp number."; else if (!/^\+?[0-9 ()-]+$/.test(phone) || digits < 7 || digits > 15) errors.phone = "Enter a number with its country code, 7 to 15 digits.";
  if (!country) errors.country = "Select your country."; else if (!countries.some(([, c]) => c === country)) errors.country = "Select a country from the list.";
  if (!/^\d+$/.test(amount) || n < offer.step) errors.amount = `The minimum is ${usd(offer.step)}.`;
  else if (n > offer.raise) errors.amount = `The total target is ${usd(offer.raise)}.`;
  else if (n % offer.step) errors.amount = `Choose a multiple of ${usd(offer.step)}.`;
  if (!g("agree")) errors.agree = "Confirm that you have read the notes.";
  if (!g("consent")) errors.consent = "We need your consent to keep your details.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, email, phone, country, amount: n } };
}
