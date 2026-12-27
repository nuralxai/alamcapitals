// The one place that uses the WhatsApp number, which comes from WHATSAPP_NUMBER in .env and is never committed.
// Pages link to /whatsapp, which forwards to the chat, so the number is never part of a page.
// Do not import this file from a component.
import type { Registration } from "./registration.ts";
import { allocation, offer, percent, usd } from "./content.ts";

/** What the opening message says, by the `about` value in the link. */
const TOPICS: Record<string, string> = {
  consultation: "a consultation",
  partnership: "partnering with you",
  investment: "investment and strategic collaboration",
  "cloud-migration": "Cloud Migration & Application Modernization",
  "emerging-technology": "Emerging Technology Consulting & Delivery",
  "software-engineering": "Software Development & Engineering",
  "cyber-security": "Cyber Security & SOC as a Service",
  "project-management": "Project & Program Management",
  "forward-deployed-engineering": "Forward Deployed Engineering",
  "managed-it": "Managed IT Services & Technology Resourcing",
  tracle: "tracle.ai",
  iqaudi: "iQAudi",
  dengue: "Dengue Early Identification & Management research",
  video: "AI-Powered Video Analytics",
  testing: "AI-Powered Software Testing",
};

/** Registrations on the Research page open with their own request instead of an enquiry. */
const REQUESTS: Record<string, string> = {
  "research-program": "register for the Research Program (IRAIRF partnership)",
  internship: "register for an Internship (IRAIRF partnership)",
  "malaysia-chapter": "join the Chapter in Malaysia (IRAIRF partnership)",
};
const pick = (from: Record<string, string>, about: string | null) => (about && Object.hasOwn(from, about) ? from[about] : undefined);

function chat(text: string) {
  const number = process.env.WHATSAPP_NUMBER;
  if (!number || !/^\d{8,15}$/.test(number)) throw new Error("WHATSAPP_NUMBER is missing or not digits only. See .env.example.");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function chatUrl(about: string | null) {
  const request = pick(REQUESTS, about) ?? `enquire about ${pick(TOPICS, about) ?? "your services"}`;
  return chat(`Hello ALAM CAPITALS, I would like to ${request}.`);
}

/** The chat with a filled-in angel investor registration. The visitor sends it from their own WhatsApp. `ref` matches it to the admin area. */
export function registrationUrl(r: Registration, ref?: string) {
  return chat([
    `Hello ${offer.company}, I would like to register as an angel investor.`, "",
    ...(ref ? [`Reference: ${ref}`] : []),
    `Name: ${r.name}`, `Email: ${r.email}`, `Phone / WhatsApp: ${r.phone}`, `Country: ${r.country}`,
    `Investment: ${usd(r.amount)}`, `Proposed allocation: ${percent(allocation(r.amount))}`, "",
    "I understand that this offering is proposed and subject to legal and regulatory confirmation, and that registering is not a payment, an allocation or a contract.",
  ].join("\n"));
}
