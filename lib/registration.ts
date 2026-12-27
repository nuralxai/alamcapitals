// Checks a share registration. The form uses it in the browser and /investors/register uses it again on the server.
import { countries } from "./countries.ts";
import { offer } from "./content.ts";

export type Registration = { name: string; email: string; phone: string; country: string; shares: number };
export type Field = keyof Registration | "agree";
export type Errors = Partial<Record<Field, string>>;

const CONTROL = /[\u0000-\u001f\u007f]/;

export function check(get: (field: Field) => string): { ok: true; data: Registration } | { ok: false; errors: Errors } {
  const g = (f: Field) => get(f).trim(), errors: Errors = {};
  const name = g("name"), email = g("email"), phone = g("phone"), country = g("country"), shares = g("shares"), n = Number(shares);
  if (!name) errors.name = "Enter your full name."; else if (name.length > 100 || CONTROL.test(name)) errors.name = "Enter a name of up to 100 characters.";
  if (!email) errors.email = "Enter your email address."; else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address like name@example.com.";
  const digits = phone.replace(/\D/g, "").length;
  if (!phone) errors.phone = "Enter your phone or WhatsApp number."; else if (!/^\+?[0-9 ()-]+$/.test(phone) || digits < 7 || digits > 15) errors.phone = "Enter a number with its country code, 7 to 15 digits.";
  if (!country) errors.country = "Select your country."; else if (!countries.some(([, c]) => c === country)) errors.country = "Select a country from the list.";
  if (!/^\d+$/.test(shares) || n < offer.lot) errors.shares = `The minimum is ${offer.lot} shares.`;
  else if (n > offer.shares) errors.shares = `Only ${offer.shares.toLocaleString("en-US")} shares are offered.`;
  else if (n % offer.lot) errors.shares = `Choose shares in tens: 10, 20, 30, 40 and so on.`;
  if (!g("agree")) errors.agree = "Confirm that you have read the notes.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, email, phone, country, shares: n } };
}
