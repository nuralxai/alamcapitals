// The one place that uses the WhatsApp number, which comes from WHATSAPP_NUMBER in .env and is never committed.
// Pages link to /whatsapp, which forwards to the chat, so the number is never part of a page.
// Do not import this file from a component.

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

export function chatUrl(about: string | null) {
  const number = process.env.WHATSAPP_NUMBER;
  if (!number || !/^\d{8,15}$/.test(number)) throw new Error("WHATSAPP_NUMBER is missing or not digits only. See .env.example.");
  const topic = (about && Object.hasOwn(TOPICS, about) && TOPICS[about]) || "your services";
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hello ALAM CAPITALS, I would like to enquire about ${topic}.`)}`;
}
